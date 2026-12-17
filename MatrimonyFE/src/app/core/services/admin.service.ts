import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdminLoginResponse,
  AdminUser,
  BlocklistResponse,
  FeaturedSlot,
  PendingProfile,
  RecentSubscription,
  SuccessStory
} from '../models/admin.models';

const ADMIN_TOKEN_KEY = 'jb_admin_token';
const ADMIN_USER_KEY = 'jb_admin_user';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly baseUrl = `${environment.apiUrl}/admin`;

  private readonly staffState = signal<AdminUser | null>(this.loadStoredStaff());
  readonly staff = this.staffState.asReadonly();
  readonly isAdminAuthenticated = computed(() => this.staffState() !== null);

  login(username: string, password: string, hsp?: string): Observable<AdminLoginResponse> {
    return this.http.post<AdminLoginResponse>(`${this.baseUrl}/login`, { username, password, hsp }).pipe(
      tap(res => {
        this.staffState.set(res.staff);
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem(ADMIN_TOKEN_KEY, res.accessToken);
          localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(res.staff));
        }
      })
    );
  }

  logout(): void {
    this.staffState.set(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
    }
    this.router.navigateByUrl('/admin/login');
  }

  getPendingVerification(): Observable<PendingProfile[]> {
    return this.http.get<PendingProfile[]>(`${this.baseUrl}/pending-verification`);
  }

  verifyProfile(id: string, approved: boolean): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/profiles/${encodeURIComponent(id)}/verify`, { approved });
  }

  getRecentSubscriptions(): Observable<RecentSubscription[]> {
    return this.http.get<RecentSubscription[]>(`${this.baseUrl}/subscriptions/recent`);
  }

  activateSubscriptions(profileIds: string[], profilesToAdd: number): Observable<{ updatedCount: number; notFoundIds: string[] }> {
    return this.http.post<{ updatedCount: number; notFoundIds: string[] }>(
      `${this.baseUrl}/subscriptions/activate`,
      { profileIds, profilesToAdd }
    );
  }

  getBlocklist(): Observable<BlocklistResponse> {
    return this.http.get<BlocklistResponse>(`${this.baseUrl}/blocklist`);
  }

  updateBlocklist(value: string, block: boolean): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/blocklist`, { value, block });
  }

  getFeaturedSlots(): Observable<FeaturedSlot[]> {
    return this.http.get<FeaturedSlot[]>(`${this.baseUrl}/featured-slots`);
  }

  updateFeaturedSlot(sno: number, profileId: string, fromDate?: string | null, toDate?: string | null): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/featured-slots/${sno}`, {
      profileId,
      fromDate: fromDate || null,
      toDate: toDate || null
    });
  }

  getSuccessStories(): Observable<SuccessStory[]> {
    return this.http.get<SuccessStory[]>(`${this.baseUrl}/success-stories`);
  }

  createSuccessStory(payload: {
    groomId: string;
    brideId: string;
    district1?: string;
    district2?: string;
    marriageDate?: string;
    display: boolean;
  }): Observable<SuccessStory> {
    return this.http.post<SuccessStory>(`${this.baseUrl}/success-stories`, {
      ...payload,
      marriageDate: payload.marriageDate || null
    });
  }

  toggleSuccessStory(sno: number, display: boolean): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/success-stories/${sno}/toggle?display=${display}`, {});
  }

  private loadStoredStaff(): AdminUser | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AdminUser;
    } catch {
      return null;
    }
  }
}
