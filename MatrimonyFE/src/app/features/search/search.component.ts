import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LookupService } from '../../core/services/lookup.service';
import { ProfileSearchService } from '../../core/services/profile-search.service';
import { SubscriptionService } from '../../core/services/subscription.service';
import { AuthService } from '../../core/services/auth.service';
import { AllLookups, CasteLookup } from '../../core/models/lookup.models';
import {
  PagedResult,
  ProfileSummary,
  SearchProfilesRequest,
  SidebarFeaturedProfilesResponse
} from '../../core/models/profile.models';
import { ProfileCardComponent } from '../../shared/components/profile-card/profile-card.component';
import { FeaturedProfilesSidebarComponent } from '../../shared/components/featured-profiles-sidebar/featured-profiles-sidebar.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ProfileCardComponent, FeaturedProfilesSidebarComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="mb-6">
        <h1 class="font-serif text-3xl font-bold text-slate-900">Search Matches</h1>
        <p class="mt-1 text-sm text-slate-500">
          @if (auth.member(); as m) {
            Showing {{ m.gender === 'M' ? 'Bride' : 'Groom' }} profiles matching your preferences.
          } @else {
            Browse verified Telugu matrimony profiles.
          }
        </p>
      </div>

      <div class="grid gap-6 lg:grid-cols-12 lg:items-start">
        <!-- Left Sidebar: Search by ID + Filters (25% width) -->
        <aside class="space-y-4 lg:col-span-3">
          <form [formGroup]="idForm" (ngSubmit)="searchById()"
                class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <label class="label">Search by JB ID</label>
            <div class="mt-2 flex items-center gap-2">
              <input type="text" formControlName="profileId" placeholder="e.g. jb100576"
                     class="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none" />
              <button type="submit" [disabled]="loading()"
                      class="shrink-0 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-700 disabled:opacity-60">
                Go
              </button>
            </div>
          </form>

          <form [formGroup]="filterForm" (ngSubmit)="runSearch(1)"
                class="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">Filters</h2>
              <button type="button" (click)="resetFilters()"
                      class="text-xs font-semibold text-slate-500 hover:text-brand-600">Reset</button>
            </div>

            @if (!auth.isAuthenticated()) {
              <div>
                <label class="label">Looking For</label>
                <select formControlName="gender" class="input">
                  <option value="">All</option>
                  <option value="F">Bride</option>
                  <option value="M">Groom</option>
                </select>
              </div>
            }

            <div>
              <label class="label">Religion</label>
              <select formControlName="religionId" (change)="onReligionChange()" class="input">
                <option value="">All Religions</option>
                @for (r of lookups()?.religions ?? []; track r.id) {
                  <option [value]="r.id">{{ r.name }}</option>
                }
              </select>
            </div>

            <div>
              <label class="label">Caste</label>
              <select formControlName="casteId" class="input">
                <option value="">All Castes</option>
                @for (c of castes(); track c.id) {
                  <option [value]="c.id">{{ c.name }}</option>
                }
              </select>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="label">Age From</label>
                <input type="number" formControlName="ageFrom" min="18" max="70" placeholder="18" class="input" />
              </div>
              <div>
                <label class="label">Age To</label>
                <input type="number" formControlName="ageTo" min="18" max="70" placeholder="35" class="input" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="label">Height From</label>
                <select formControlName="heightFrom" class="input">
                  <option value="">Any</option>
                  @for (h of lookups()?.heights ?? []; track h.id) {
                    <option [value]="h.id">{{ h.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="label">Height To</label>
                <select formControlName="heightTo" class="input">
                  <option value="">Any</option>
                  @for (h of lookups()?.heights ?? []; track h.id) {
                    <option [value]="h.id">{{ h.name }}</option>
                  }
                </select>
              </div>
            </div>

            <div>
              <label class="label">Marital Status</label>
              <div class="mt-1.5 space-y-1.5">
                @for (ms of lookups()?.maritalStatuses ?? []; track ms.id) {
                  <label class="flex items-center gap-2 text-xs text-slate-700">
                    <input type="checkbox"
                           [checked]="selectedMs().includes(ms.id)"
                           (change)="toggleSelection(selectedMs, ms.id)"
                           class="rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
                    {{ ms.name }}
                  </label>
                }
              </div>
            </div>

            <div>
              <label class="label">Qualification</label>
              <select formControlName="qualificationId" class="input">
                <option value="">Any Qualification</option>
                @for (q of lookups()?.qualifications ?? []; track q.id) {
                  <option [value]="q.id">{{ q.name }}</option>
                }
              </select>
            </div>

            <div>
              <label class="label">Occupation</label>
              <select formControlName="occupationId" class="input">
                <option value="">Any Occupation</option>
                @for (o of lookups()?.occupations ?? []; track o.id) {
                  <option [value]="o.id">{{ o.name }}</option>
                }
              </select>
            </div>

            <div>
              <label class="label">Native District</label>
              <select formControlName="nativeDistrictId" class="input">
                <option value="">Any District</option>
                @for (d of lookups()?.districts ?? []; track d.id) {
                  <option [value]="d.id">{{ d.name }}</option>
                }
              </select>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="label">Income Min</label>
                <input type="number" formControlName="incomeFrom" min="0" placeholder="0" class="input" />
              </div>
              <div>
                <label class="label">Income Max</label>
                <input type="number" formControlName="incomeTo" min="0" placeholder="Any" class="input" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="label">Photo</label>
                <select formControlName="hasPhoto" class="input">
                  <option value="">All</option>
                  <option value="true">With Photo</option>
                  <option value="false">Without Photo</option>
                </select>
              </div>
              <div>
                <label class="label">Sort Order</label>
                <select formControlName="order" class="input">
                  <option value="desc">Newest First</option>
                  <option value="asc">Oldest First</option>
                </select>
              </div>
            </div>

            <button type="submit" [disabled]="loading()"
                    class="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white shadow transition hover:bg-brand-700 disabled:opacity-60">
              {{ loading() ? 'Searching...' : 'Apply Filters' }}
            </button>

            @if (auth.isAuthenticated()) {
              <div class="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <button type="button" (click)="savePreferences()"
                        class="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100">
                  Save Search
                </button>
                <button type="button" (click)="loadSavedPreferences()"
                        class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  Load Saved
                </button>
              </div>
              @if (savedMsg()) {
                <p class="text-xs font-medium text-emerald-700">{{ savedMsg() }}</p>
              }
            }
          </form>
        </aside>

        <!-- Results Column (Single Column, 50% width) -->
        <section class="lg:col-span-6">
          @if (loading()) {
            <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Searching matching profiles...
            </div>
          } @else {
            @if (results(); as res) {
            <div class="mb-4 flex items-center justify-between text-sm text-slate-600">
              <span>
                Found <strong class="text-slate-900">{{ res.totalCount | number }}</strong> matching profiles
              </span>
              @if (res.totalPages > 0) {
                <span>Page {{ res.page }} of {{ res.totalPages }}</span>
              }
            </div>

            @if (res.items.length === 0) {
              <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <p class="text-base font-semibold text-slate-800">No matching profiles found.</p>
                <p class="mt-1 text-sm text-slate-500">Try broadening your age, caste, or income filters.</p>
              </div>
            } @else {
              <div class="grid grid-cols-1 gap-4">
                @for (p of res.items; track p.id) {
                  <app-profile-card [profile]="p" variant="detailed" [isUnlocked]="isProfileUnlocked(p)" />
                }
              </div>

              @if (res.totalPages > 1) {
                <div class="mt-8 flex items-center justify-center gap-3">
                  <button type="button" [disabled]="res.page <= 1" (click)="runSearch(res.page - 1)"
                          class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                    &larr; Previous
                  </button>
                  <span class="text-xs font-semibold text-slate-600">
                    Page {{ res.page }} / {{ res.totalPages }}
                  </span>
                  <button type="button" [disabled]="res.page >= res.totalPages" (click)="runSearch(res.page + 1)"
                          class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                    Next &rarr;
                  </button>
                </div>
              }
            }
            }
          }
        </section>

        <!-- Right Sidebar: Featured Profiles / Recently Logged (same-caste fallback like legacy advancedSearch) -->
        <aside class="space-y-4 lg:col-span-3">
          <app-featured-profiles-sidebar [sidebarFeatured]="sidebarFeatured()" [loading]="featuredLoading()" />
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .label { @apply block text-xs font-semibold uppercase tracking-wider text-slate-600; }
    .input { @apply mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none; }
  `]
})
export class SearchComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly lookupService = inject(LookupService);
  private readonly searchService = inject(ProfileSearchService);
  private readonly subscriptionService = inject(SubscriptionService);
  readonly auth = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly lookups = signal<AllLookups | null>(null);
  readonly castes = signal<CasteLookup[]>([]);
  readonly selectedMs = signal<number[]>([]);
  readonly results = signal<PagedResult<ProfileSummary> | null>(null);
  readonly unlockedIds = signal<Set<string>>(new Set());
  readonly loading = signal(false);
  readonly savedMsg = signal<string | null>(null);
  readonly sidebarFeatured = signal<SidebarFeaturedProfilesResponse | null>(null);
  readonly featuredLoading = signal(false);

  readonly idForm = this.fb.nonNullable.group({
    profileId: ['']
  });

  readonly filterForm = this.fb.nonNullable.group({
    gender: [''],
    religionId: [''],
    casteId: [''],
    ageFrom: [''],
    ageTo: [''],
    heightFrom: [''],
    heightTo: [''],
    qualificationId: [''],
    occupationId: [''],
    nativeDistrictId: [''],
    incomeFrom: [''],
    incomeTo: [''],
    hasPhoto: [''],
    order: ['desc' as 'asc' | 'desc']
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.lookupService.getAllLookups().subscribe(data => this.lookups.set(data));

    const qp = this.route.snapshot.queryParamMap;
    const religionId = qp.get('religionId') ?? '';
    const casteId = qp.get('casteId') ?? '';
    const gender = qp.get('gender') ?? '';
    const occupationId = qp.get('occupationId') ?? '';
    const profileId = qp.get('profileId') ?? '';

    if (this.auth.isAuthenticated()) {
      this.subscriptionService.getMySubscription().subscribe({
        next: sub => {
          this.unlockedIds.set(new Set((sub.unlockedProfileIds ?? []).map(id => id.toLowerCase())));
        }
      });
    }

    if (profileId) {
      this.idForm.controls.profileId.setValue(profileId);
    }

    this.filterForm.patchValue({ gender, religionId, casteId, occupationId });

    this.lookupService.getCastes(religionId ? Number(religionId) : undefined).subscribe(c => {
      this.castes.set(c);
      this.filterForm.controls.casteId.setValue(casteId);
    });

    if (profileId) {
      this.searchById();
      this.loadSidebarFeatured();
    } else {
      this.runSearch(1);
      if (this.auth.isAuthenticated()) {
        this.loadSidebarFeatured();
      }
    }
  }

  isProfileUnlocked(profile: ProfileSummary): boolean {
    return Boolean(profile.isUnlocked) || this.unlockedIds().has(profile.id.toLowerCase());
  }

  loadSidebarFeatured(): void {
    const v = this.filterForm.getRawValue();
    this.featuredLoading.set(true);
    this.searchService.getSidebarFeatured({
      gender: !this.auth.isAuthenticated() ? (v.gender || undefined) : undefined,
      casteId: !this.auth.isAuthenticated() && v.casteId ? Number(v.casteId) : undefined,
      limit: 10
    }).subscribe({
      next: res => {
        this.sidebarFeatured.set(res);
        this.featuredLoading.set(false);
      },
      error: () => this.featuredLoading.set(false)
    });
  }

  onReligionChange(): void {
    const rid = this.filterForm.controls.religionId.value;
    this.filterForm.controls.casteId.setValue('');
    this.lookupService.getCastes(rid ? Number(rid) : undefined).subscribe(c => this.castes.set(c));
  }

  toggleSelection(listSignal: ReturnType<typeof signal<number[]>>, id: number): void {
    const curr = listSignal();
    listSignal.set(curr.includes(id) ? curr.filter(x => x !== id) : [...curr, id]);
  }

  searchById(): void {
    const id = this.idForm.controls.profileId.value.trim();
    if (!id) {
      this.runSearch(1);
      return;
    }
    this.loading.set(true);
    this.searchService.search({ profileId: id, page: 1, pageSize: 12 }).subscribe({
      next: res => {
        this.results.set(res);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  runSearch(page: number): void {
    this.idForm.controls.profileId.setValue('');
    this.loading.set(true);
    const req = this.buildRequest(page);

    this.searchService.search(req).subscribe({
      next: res => {
        this.results.set(res);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    if (page === 1 && !this.auth.isAuthenticated()) {
      this.loadSidebarFeatured();
    }
  }

  resetFilters(): void {
    this.filterForm.reset({
      gender: '',
      religionId: '',
      casteId: '',
      ageFrom: '',
      ageTo: '',
      heightFrom: '',
      heightTo: '',
      qualificationId: '',
      occupationId: '',
      nativeDistrictId: '',
      incomeFrom: '',
      incomeTo: '',
      hasPhoto: '',
      order: 'desc'
    });
    this.selectedMs.set([]);
    this.lookupService.getCastes().subscribe(c => this.castes.set(c));
    this.runSearch(1);
  }

  savePreferences(): void {
    const payload = {
      filters: this.filterForm.getRawValue(),
      ms: this.selectedMs()
    };
    this.searchService.saveSearch(JSON.stringify(payload)).subscribe({
      next: res => this.savedMsg.set(res.message)
    });
  }

  loadSavedPreferences(): void {
    this.searchService.getSavedSearch().subscribe({
      next: res => {
        if (!res.searchJson) {
          this.savedMsg.set('No saved search found yet.');
          return;
        }
        try {
          const parsed = JSON.parse(res.searchJson);
          if (parsed.filters) {
            this.filterForm.patchValue(parsed.filters);
            if (parsed.filters.religionId) {
              this.lookupService.getCastes(Number(parsed.filters.religionId)).subscribe(c => {
                this.castes.set(c);
                this.filterForm.controls.casteId.setValue(parsed.filters.casteId ?? '');
              });
            }
          }
          if (Array.isArray(parsed.ms)) {
            this.selectedMs.set(parsed.ms);
          }
          this.savedMsg.set('Loaded saved search.');
          this.runSearch(1);
        } catch {
          this.savedMsg.set('Legacy saved search format cannot be loaded directly.');
        }
      }
    });
  }

  private buildRequest(page: number): SearchProfilesRequest {
    const v = this.filterForm.getRawValue();
    return {
      gender: v.gender || undefined,
      religionId: v.religionId ? Number(v.religionId) : undefined,
      casteId: v.casteId ? Number(v.casteId) : undefined,
      ageFrom: v.ageFrom ? Number(v.ageFrom) : undefined,
      ageTo: v.ageTo ? Number(v.ageTo) : undefined,
      heightFrom: v.heightFrom ? Number(v.heightFrom) : undefined,
      heightTo: v.heightTo ? Number(v.heightTo) : undefined,
      maritalStatusIds: this.selectedMs().length ? this.selectedMs() : undefined,
      qualificationIds: v.qualificationId ? [Number(v.qualificationId)] : undefined,
      occupationIds: v.occupationId ? [Number(v.occupationId)] : undefined,
      nativeDistrictIds: v.nativeDistrictId ? [Number(v.nativeDistrictId)] : undefined,
      incomeFrom: v.incomeFrom ? Number(v.incomeFrom) : undefined,
      incomeTo: v.incomeTo ? Number(v.incomeTo) : undefined,
      hasPhoto: v.hasPhoto === '' ? undefined : v.hasPhoto === 'true',
      order: v.order,
      page,
      pageSize: 12
    };
  }
}
