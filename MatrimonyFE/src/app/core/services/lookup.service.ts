import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AllLookups,
  CasteLookup,
  DistrictLookup,
  GothramLookup,
  HealthStatus
} from '../models/lookup.models';

@Injectable({ providedIn: 'root' })
export class LookupService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  private allLookups$?: Observable<AllLookups>;

  getAllLookups(): Observable<AllLookups> {
    if (!this.allLookups$) {
      this.allLookups$ = this.http
        .get<AllLookups>(`${this.baseUrl}/lookups/all`)
        .pipe(shareReplay(1));
    }
    return this.allLookups$;
  }

  getCastes(religionId?: number): Observable<CasteLookup[]> {
    let params = new HttpParams();
    if (religionId != null) {
      params = params.set('religionId', religionId);
    }
    return this.http.get<CasteLookup[]>(`${this.baseUrl}/lookups/castes`, { params });
  }

  getGothrams(casteId?: number): Observable<GothramLookup[]> {
    let params = new HttpParams();
    if (casteId != null) {
      params = params.set('casteId', casteId);
    }
    return this.http.get<GothramLookup[]>(`${this.baseUrl}/lookups/gothrams`, { params });
  }

  getDistricts(regionId?: number): Observable<DistrictLookup[]> {
    let params = new HttpParams();
    if (regionId != null) {
      params = params.set('regionId', regionId);
    }
    return this.http.get<DistrictLookup[]>(`${this.baseUrl}/lookups/districts`, { params });
  }

  getHealth(): Observable<HealthStatus> {
    return this.http.get<HealthStatus>(`${this.baseUrl}/health`);
  }
}
