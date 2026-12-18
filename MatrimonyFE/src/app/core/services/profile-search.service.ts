import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  FeaturedProfilesResponse,
  PagedResult,
  ProfileDetail,
  ProfileSummary,
  SearchProfilesRequest,
  SidebarFeaturedProfilesResponse
} from '../models/profile.models';

@Injectable({ providedIn: 'root' })
export class ProfileSearchService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/profiles`;

  getFeatured(): Observable<FeaturedProfilesResponse> {
    return this.http.get<FeaturedProfilesResponse>(`${this.baseUrl}/featured`);
  }

  getSidebarFeatured(opts?: { gender?: string; casteId?: number; limit?: number }): Observable<SidebarFeaturedProfilesResponse> {
    let params = new HttpParams();
    if (opts?.gender) {
      params = params.set('gender', opts.gender);
    }
    if (opts?.casteId) {
      params = params.set('casteId', String(opts.casteId));
    }
    if (opts?.limit) {
      params = params.set('limit', String(opts.limit));
    }
    return this.http.get<SidebarFeaturedProfilesResponse>(`${this.baseUrl}/featured/sidebar`, { params });
  }

  search(req: SearchProfilesRequest): Observable<PagedResult<ProfileSummary>> {
    let params = new HttpParams();

    const appendScalar = (key: string, val: unknown) => {
      if (val !== undefined && val !== null && val !== '') {
        params = params.set(key, String(val));
      }
    };

    appendScalar('profileId', req.profileId);
    appendScalar('gender', req.gender);
    appendScalar('religionId', req.religionId);
    appendScalar('casteId', req.casteId);
    appendScalar('ageFrom', req.ageFrom);
    appendScalar('ageTo', req.ageTo);
    appendScalar('heightFrom', req.heightFrom);
    appendScalar('heightTo', req.heightTo);
    appendScalar('workingPlaceId', req.workingPlaceId);
    appendScalar('foreignInterest', req.foreignInterest);
    appendScalar('incomeFrom', req.incomeFrom);
    appendScalar('incomeTo', req.incomeTo);
    appendScalar('hasPhoto', req.hasPhoto);
    appendScalar('city', req.city);
    appendScalar('order', req.order);
    appendScalar('page', req.page);
    appendScalar('pageSize', req.pageSize);

    req.maritalStatusIds?.forEach(id => { params = params.append('maritalStatusIds', id); });
    req.qualificationIds?.forEach(id => { params = params.append('qualificationIds', id); });
    req.occupationIds?.forEach(id => { params = params.append('occupationIds', id); });
    req.nativeDistrictIds?.forEach(id => { params = params.append('nativeDistrictIds', id); });

    return this.http.get<PagedResult<ProfileSummary>>(`${this.baseUrl}/search`, { params });
  }

  getById(id: string): Observable<ProfileDetail> {
    return this.http.get<ProfileDetail>(`${this.baseUrl}/${encodeURIComponent(id)}`);
  }

  getSavedSearch(): Observable<{ searchJson: string }> {
    return this.http.get<{ searchJson: string }>(`${this.baseUrl}/saved-search`);
  }

  saveSearch(searchJson: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/saved-search`, { searchJson });
  }

  forwardProfile(
    targetId: string,
    payload: { senderName: string; senderPhone: string; friendName: string; friendEmail: string; relation: string }
  ): Observable<{ message: string; delivered: boolean }> {
    return this.http.post<{ message: string; delivered: boolean }>(
      `${this.baseUrl}/${encodeURIComponent(targetId)}/forward`,
      payload
    );
  }

  resolveMediaUrl(relativeOrAbsolute?: string | null): string | null {
    if (!relativeOrAbsolute) {
      return null;
    }
    if (relativeOrAbsolute.startsWith('http')) {
      return relativeOrAbsolute;
    }
    const apiRoot = environment.apiUrl.replace(/\/api\/?$/, '');
    return `${apiRoot}${relativeOrAbsolute}`;
  }
}
