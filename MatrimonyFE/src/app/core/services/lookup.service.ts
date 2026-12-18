import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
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
  private allCastes$?: Observable<CasteLookup[]>;

  getAllLookups(): Observable<AllLookups> {
    if (!this.allLookups$) {
      this.allLookups$ = this.http
        .get<AllLookups>(`${this.baseUrl}/lookups/all`)
        .pipe(
          shareReplay(1),
          catchError(err => {
            this.allLookups$ = undefined;
            return throwError(() => err);
          })
        );
    }
    return this.allLookups$;
  }

  getCastes(religionId?: number): Observable<CasteLookup[]> {
    if (!this.allCastes$) {
      this.allCastes$ = this.http
        .get<CasteLookup[]>(`${this.baseUrl}/lookups/castes`)
        .pipe(
          shareReplay(1),
          catchError(err => {
            this.allCastes$ = undefined;
            return throwError(() => err);
          })
        );
    }
    if (religionId != null) {
      return this.allCastes$.pipe(
        map(list => list.filter(c => c.religionId === religionId))
      );
    }
    return this.allCastes$;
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
