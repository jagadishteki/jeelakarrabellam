import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, map, of, timeout } from 'rxjs';
import { LookupService } from '../services/lookup.service';
import { AllLookups, CasteLookup } from '../models/lookup.models';

export interface QuickSearchLookupsData {
  lookups: AllLookups | null;
  castes: CasteLookup[];
  error: string | null;
}

export const quickSearchLookupsResolver: ResolveFn<QuickSearchLookupsData> = () => {
  const lookupService = inject(LookupService);

  return forkJoin({
    lookups: lookupService.getAllLookups(),
    castes: lookupService.getCastes()
  }).pipe(
    timeout(4000),
    map(({ lookups, castes }) => ({ lookups, castes, error: null })),
    catchError(() =>
      of({
        lookups: null,
        castes: [],
        error: null
      })
    )
  );
};
