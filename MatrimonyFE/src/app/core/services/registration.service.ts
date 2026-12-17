import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import {
  RegisterStep1Request,
  RegisterStep1Response,
  RegisterStep2Request,
  RegisterStep2Response,
  RegisterStep3Request
} from '../models/registration.models';

@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly baseUrl = `${environment.apiUrl}/registration`;

  submitStep1(request: RegisterStep1Request): Observable<RegisterStep1Response> {
    return this.http.post<RegisterStep1Response>(`${this.baseUrl}/step1`, request).pipe(
      tap(res => this.auth.applySession(res.accessToken, res.member))
    );
  }

  submitStep2(request: RegisterStep2Request): Observable<RegisterStep2Response> {
    return this.http.put<RegisterStep2Response>(`${this.baseUrl}/step2`, request).pipe(
      tap(res => this.auth.applySession(res.accessToken, res.member))
    );
  }

  submitStep3(request: RegisterStep3Request): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/step3`, request);
  }
}
