import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  HoroscopeCompatibility,
  SubscriptionStatus,
  UnlockedContact
} from '../models/subscription.models';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/subscriptions`;

  getMySubscription(): Observable<SubscriptionStatus> {
    return this.http.get<SubscriptionStatus>(`${this.baseUrl}/me`);
  }

  unlockContact(targetId: string): Observable<UnlockedContact> {
    return this.http.post<UnlockedContact>(
      `${this.baseUrl}/unlock-contact/${encodeURIComponent(targetId)}`,
      {}
    );
  }

  checkCompatibility(targetId: string): Observable<HoroscopeCompatibility> {
    return this.http.get<HoroscopeCompatibility>(
      `${this.baseUrl}/compatibility/${encodeURIComponent(targetId)}`
    );
  }
}
