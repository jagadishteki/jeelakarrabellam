import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthenticatedMember,
  ChangePasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest
} from '../models/auth.models';

const TOKEN_KEY = 'jb_token';
const MEMBER_KEY = 'jb_member';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly memberState = signal<AuthenticatedMember | null>(this.loadStoredMember());

  readonly member = this.memberState.asReadonly();
  readonly isAuthenticated = computed(() => this.memberState() !== null);

  constructor() {
    if (isPlatformBrowser(this.platformId) && this.getToken()) {
      this.refreshCurrentMember().subscribe({
        error: () => this.clearSession()
      });
    }
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, request).pipe(
      tap(res => {
        if (!res.requiresProfileSelection && res.accessToken && res.member) {
          this.setSession(res.accessToken, res.member);
        }
      })
    );
  }

  refreshCurrentMember(): Observable<AuthenticatedMember> {
    return this.http.get<AuthenticatedMember>(`${this.baseUrl}/me`).pipe(
      tap(member => {
        this.memberState.set(member);
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem(MEMBER_KEY, JSON.stringify(member));
        }
      })
    );
  }

  requestPasswordReset(identifier: string): Observable<ForgotPasswordResponse> {
    return this.http.post<ForgotPasswordResponse>(`${this.baseUrl}/forgot-password`, { identifier });
  }

  resetPassword(request: ResetPasswordRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/reset-password`, request);
  }

  changePassword(request: ChangePasswordRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/change-password`, request);
  }

  logout(): void {
    this.clearSession();
    this.router.navigateByUrl('/login');
  }

  getToken(): string | null {
    return isPlatformBrowser(this.platformId) ? localStorage.getItem(TOKEN_KEY) : null;
  }

  applySession(token: string, member: AuthenticatedMember): void {
    this.setSession(token, member);
  }

  private setSession(token: string, member: AuthenticatedMember): void {
    this.memberState.set(member);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(MEMBER_KEY, JSON.stringify(member));
    }
  }

  private clearSession(): void {
    this.memberState.set(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(MEMBER_KEY);
    }
  }

  private loadStoredMember(): AuthenticatedMember | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    const raw = localStorage.getItem(MEMBER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthenticatedMember;
    } catch {
      return null;
    }
  }
}
