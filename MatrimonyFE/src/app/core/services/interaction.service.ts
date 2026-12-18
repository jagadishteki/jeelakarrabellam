import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  InteractionProfileItem,
  ProfileInteractionStatus,
  ProfileRequestsResponse
} from '../models/interaction.models';
import { PagedResult, ProfileDetail, SearchProfilesRequest } from '../models/profile.models';

@Injectable({ providedIn: 'root' })
export class InteractionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/interactions`;

  getStatus(targetId: string): Observable<ProfileInteractionStatus> {
    return this.http.get<ProfileInteractionStatus>(`${this.baseUrl}/status/${encodeURIComponent(targetId)}`);
  }

  getShortlist(): Observable<InteractionProfileItem[]> {
    return this.http.get<InteractionProfileItem[]>(`${this.baseUrl}/shortlist`);
  }

  searchShortlist(request: SearchProfilesRequest): Observable<PagedResult<InteractionProfileItem>> {
    return this.http.post<PagedResult<InteractionProfileItem>>(`${this.baseUrl}/shortlist/search`, request);
  }

  addShortlist(targetId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/shortlist/${encodeURIComponent(targetId)}`, {});
  }

  removeShortlist(targetId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/shortlist/${encodeURIComponent(targetId)}`);
  }

  expressInterest(targetId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/express-interest/${encodeURIComponent(targetId)}`, {});
  }

  getInterests(box: 'sent' | 'received'): Observable<InteractionProfileItem[]> {
    const params = new HttpParams().set('box', box);
    return this.http.get<InteractionProfileItem[]>(`${this.baseUrl}/interests`, { params });
  }

  respondInterest(targetId: string, action: 'accept' | 'decline'): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/interests/${encodeURIComponent(targetId)}/respond`,
      { action }
    );
  }

  getViewed(): Observable<InteractionProfileItem[]> {
    return this.http.get<InteractionProfileItem[]>(`${this.baseUrl}/viewed`);
  }

  searchViewed(request: SearchProfilesRequest): Observable<PagedResult<InteractionProfileItem>> {
    return this.http.post<PagedResult<InteractionProfileItem>>(`${this.baseUrl}/viewed/search`, request);
  }

  compareProfiles(ids: string[]): Observable<ProfileDetail[]> {
    const params = new HttpParams().set('ids', ids.join(','));
    return this.http.get<ProfileDetail[]>(`${this.baseUrl}/compare`, { params });
  }

  reportProfile(targetId: string, type: string, remark?: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/report/${encodeURIComponent(targetId)}`,
      { type, remark }
    );
  }

  sendRequest(targetId: string, requestType: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/requests/${encodeURIComponent(targetId)}`,
      { requestType }
    );
  }

  getRequests(): Observable<ProfileRequestsResponse> {
    return this.http.get<ProfileRequestsResponse>(`${this.baseUrl}/requests`);
  }
}
