import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { InteractionService } from '../../core/services/interaction.service';
import { LookupService } from '../../core/services/lookup.service';
import { ProfileSearchService } from '../../core/services/profile-search.service';
import { InteractionProfileItem } from '../../core/models/interaction.models';
import { AllLookups, CasteLookup } from '../../core/models/lookup.models';
import {
  PagedResult,
  ProfileDetail,
  SearchProfilesRequest,
  SidebarFeaturedProfilesResponse
} from '../../core/models/profile.models';
import { ProfileCardComponent } from '../../shared/components/profile-card/profile-card.component';
import { FeaturedProfilesSidebarComponent } from '../../shared/components/featured-profiles-sidebar/featured-profiles-sidebar.component';

type MatchesTab = 'shortlist' | 'viewed' | 'compare';

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    ProfileCardComponent,
    FeaturedProfilesSidebarComponent
  ],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-serif text-3xl font-bold text-slate-900">Matches &amp; Activity</h1>
          <p class="mt-1 text-sm text-slate-500">Manage shortlisted profiles, viewed history, and side-by-side comparison.</p>
        </div>

        @if (compareIds().length >= 2) {
          <button type="button" (click)="openCompare()"
                  class="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-brand-700">
            Compare Selected ({{ compareIds().length }})
          </button>
        }
      </div>

      <!-- Tabs -->
      <div class="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button type="button" (click)="switchTab('shortlist')" class="tab" [class.tab-active]="tab() === 'shortlist'">Shortlisted</button>
        <button type="button" (click)="switchTab('viewed')" class="tab" [class.tab-active]="tab() === 'viewed'">Viewed Profiles</button>
        <button type="button" (click)="switchTab('compare')" class="tab" [class.tab-active]="tab() === 'compare'">Compare ({{ compareIds().length }})</button>
      </div>

      @if (message()) {
        <div class="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {{ message() }}
        </div>
      }

      @if (tab() === 'shortlist' || tab() === 'viewed') {
        <div class="grid gap-6 lg:grid-cols-12 lg:items-start">
          <!-- Left Sidebar: Search by ID + Filters (25% width) -->
          <aside class="space-y-4 lg:col-span-3">
            <form [formGroup]="idForm" (ngSubmit)="searchById()"
                  class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <label class="label">Search by JB ID</label>
              <p class="mt-0.5 text-[11px] text-slate-500">
                Searches within your {{ tab() === 'shortlist' ? 'shortlisted' : 'viewed' }} profiles only.
              </p>
              <div class="mt-2 flex items-center gap-2">
                <input type="text" formControlName="profileId" placeholder="e.g. jb100576"
                       class="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none" />
                <button type="submit" [disabled]="loading()"
                        class="shrink-0 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-700 disabled:opacity-60">
                  Go
                </button>
              </div>
            </form>

            <form [formGroup]="filterForm" (ngSubmit)="runScopedSearch(1)"
                  class="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <div class="flex items-center justify-between">
                  <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">
                    Filter {{ tab() === 'shortlist' ? 'Shortlisted' : 'Viewed' }}
                  </h2>
                  <button type="button" (click)="resetFilters()"
                          class="text-xs font-semibold text-slate-500 hover:text-brand-600">Reset</button>
                </div>
                <p class="mt-1 text-[11px] text-slate-500">
                  Applies to your {{ tab() === 'shortlist' ? 'shortlisted' : 'viewed' }} profiles only.
                </p>
              </div>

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
            </form>
          </aside>

          <!-- Middle Column: Detailed Profile Cards (50% width) -->
          <section class="lg:col-span-6">
            @if (loading()) {
              <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                Searching {{ tab() === 'shortlist' ? 'shortlisted' : 'viewed' }} profiles...
              </div>
            } @else {
              @if (pagedResults(); as res) {
                <div class="mb-4 flex items-center justify-between text-sm text-slate-600">
                  <span>
                    Found <strong class="text-slate-900">{{ res.totalCount | number }}</strong>
                    matching {{ tab() === 'shortlist' ? 'shortlisted' : 'viewed' }} profiles
                  </span>
                  @if (res.totalPages > 0) {
                    <span>Page {{ res.page }} of {{ res.totalPages }}</span>
                  }
                </div>

                @if (res.items.length === 0) {
                  <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                    @if (hasActiveFilters()) {
                      <p class="text-base font-semibold text-slate-800">
                        No matching {{ tab() === 'shortlist' ? 'shortlisted' : 'viewed' }} profiles found.
                      </p>
                      <p class="mt-1 text-sm text-slate-500">Try broadening your filters or resetting search.</p>
                    } @else if (tab() === 'shortlist') {
                      <p class="text-sm text-slate-500">
                        No shortlisted profiles yet. <a routerLink="/search" class="font-semibold text-brand-600 hover:underline">Browse profiles</a>
                      </p>
                    } @else {
                      <p class="text-sm text-slate-500">No viewed profiles recorded yet.</p>
                    }
                  </div>
                } @else {
                  <div class="grid grid-cols-1 gap-4">
                    @for (item of res.items; track item.profile.id) {
                      @if (tab() === 'shortlist') {
                        <div class="space-y-2">
                          <app-profile-card [profile]="item.profile" variant="detailed" />
                          <div class="flex items-center justify-between px-2 text-xs">
                            <label class="flex items-center gap-2 font-semibold text-slate-600">
                              <input type="checkbox"
                                     [checked]="compareIds().includes(item.profile.id)"
                                     (change)="toggleCompare(item.profile.id)"
                                     class="rounded text-brand-600" />
                              Select to compare
                            </label>
                            <button type="button" (click)="removeShortlist(item.profile.id)"
                                    class="font-semibold text-red-600 hover:underline">
                              Remove
                            </button>
                          </div>
                        </div>
                      } @else {
                        <div class="space-y-1">
                          <app-profile-card [profile]="item.profile" variant="detailed" />
                          @if (item.interactionDate) {
                            <p class="px-2 text-right text-[11px] text-slate-500">Viewed {{ item.interactionDate | date:'medium' }}</p>
                          }
                        </div>
                      }
                    }
                  </div>

                  @if (res.totalPages > 1) {
                    <div class="mt-8 flex items-center justify-center gap-3">
                      <button type="button" [disabled]="res.page <= 1" (click)="runScopedSearch(res.page - 1)"
                              class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                        &larr; Previous
                      </button>
                      <span class="text-xs font-semibold text-slate-600">
                        Page {{ res.page }} / {{ res.totalPages }}
                      </span>
                      <button type="button" [disabled]="res.page >= res.totalPages" (click)="runScopedSearch(res.page + 1)"
                              class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                        Next &rarr;
                      </button>
                    </div>
                  }
                }
              }
            }
          </section>

          <!-- Right Sidebar: Featured Profiles (25% width) -->
          <aside class="space-y-4 lg:col-span-3">
            <app-featured-profiles-sidebar [sidebarFeatured]="sidebarFeatured()" [loading]="featuredLoading()" />
          </aside>
        </div>
      } @else if (loading()) {
        <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading...
        </div>
      } @else {
        @if (tab() === 'compare') {
          @if (compared().length < 2) {
            <div class="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Select 2 to 4 profiles from your Shortlisted tab to compare them side by side.
            </div>
          } @else {
            <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table class="w-full text-left text-xs">
                <thead class="bg-brand-50 text-brand-800">
                  <tr>
                    <th class="p-3 font-bold">Attribute</th>
                    @for (c of compared(); track c.id) {
                      <th class="p-3 font-bold">
                        <a [routerLink]="['/profiles', c.id]" target="_blank" rel="noopener noreferrer" class="hover:underline">{{ c.surName }} {{ c.name }} ({{ c.id }})</a>
                      </th>
                    }
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr><td class="p-3 font-semibold text-slate-500">Age / DOB</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.ageYears ? (c.ageYears + ' yrs') : 'N/A' }}@if (c.dob) { ({{ c.dob }}) }</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Height</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.height }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Marital Status</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.maritalStatus }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Caste / Gothram</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.caste }} &middot; {{ c.gothram }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Star / Rasi</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.star }} {{ c.padam }} &middot; {{ c.rasi }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Education</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.qualificationDetail || c.qualification }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Occupation</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.occupationDetail || c.occupation }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Income</td>@for (c of compared(); track c.id) {<td class="p-3">Rs. {{ c.income | number }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Native / City</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.nativeDistrict }} &middot; {{ c.city }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Property (Cr)</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.propertyValue }}</td>}</tr>
                </tbody>
              </table>
            </div>
          }
        }
      }
    </div>
  `,
  styles: [`
    .tab { @apply rounded-xl px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100; }
    .tab-active { @apply bg-brand-600 text-white hover:bg-brand-700; }
    .label { @apply block text-xs font-semibold uppercase tracking-wider text-slate-600; }
    .input { @apply mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none; }
  `]
})
export class MatchesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly interactionService = inject(InteractionService);
  private readonly lookupService = inject(LookupService);
  private readonly searchService = inject(ProfileSearchService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly tab = signal<MatchesTab>('shortlist');
  readonly loading = signal(true);
  readonly message = signal<string | null>(null);
  readonly pagedResults = signal<PagedResult<InteractionProfileItem> | null>(null);
  readonly compareIds = signal<string[]>([]);
  readonly compared = signal<ProfileDetail[]>([]);
  readonly lookups = signal<AllLookups | null>(null);
  readonly castes = signal<CasteLookup[]>([]);
  readonly selectedMs = signal<number[]>([]);
  readonly sidebarFeatured = signal<SidebarFeaturedProfilesResponse | null>(null);
  readonly featuredLoading = signal(false);

  readonly idForm = this.fb.nonNullable.group({
    profileId: ['']
  });

  readonly filterForm = this.fb.nonNullable.group({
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
    this.lookupService.getCastes().subscribe(c => this.castes.set(c));
    this.loadTab('shortlist');
    this.loadSidebarFeatured();
  }

  private loadSidebarFeatured(): void {
    this.featuredLoading.set(true);
    this.searchService.getSidebarFeatured({ limit: 10 }).subscribe({
      next: res => {
        this.sidebarFeatured.set(res);
        this.featuredLoading.set(false);
      },
      error: () => this.featuredLoading.set(false)
    });
  }

  switchTab(next: MatchesTab): void {
    const hadReligionFilter = Boolean(this.filterForm.controls.religionId.value);
    this.tab.set(next);
    this.message.set(null);
    if (next === 'shortlist' || next === 'viewed') {
      this.clearFilterState();
      if (hadReligionFilter) {
        this.lookupService.getCastes().subscribe(c => this.castes.set(c));
      }
    }
    this.loadTab(next);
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
      this.runScopedSearch(1);
      return;
    }
    this.executeScopedSearch({ profileId: id, order: this.filterForm.controls.order.value, page: 1, pageSize: 12 });
  }

  runScopedSearch(page: number): void {
    this.idForm.controls.profileId.setValue('');
    const req = this.buildRequest(page);
    this.executeScopedSearch(req);
  }

  resetFilters(): void {
    this.clearFilterState();
    this.lookupService.getCastes().subscribe(c => this.castes.set(c));
    this.runScopedSearch(1);
  }

  hasActiveFilters(): boolean {
    if (this.idForm.controls.profileId.value.trim()) {
      return true;
    }
    if (this.selectedMs().length > 0) {
      return true;
    }
    const v = this.filterForm.getRawValue();
    return Boolean(
      v.religionId ||
      v.casteId ||
      v.ageFrom ||
      v.ageTo ||
      v.heightFrom ||
      v.heightTo ||
      v.qualificationId ||
      v.occupationId ||
      v.nativeDistrictId ||
      v.incomeFrom ||
      v.incomeTo ||
      v.hasPhoto
    );
  }

  toggleCompare(id: string): void {
    const curr = this.compareIds();
    if (curr.includes(id)) {
      this.compareIds.set(curr.filter(x => x !== id));
    } else if (curr.length < 4) {
      this.compareIds.set([...curr, id]);
    }
  }

  openCompare(): void {
    this.switchTab('compare');
  }

  removeShortlist(id: string): void {
    this.interactionService.removeShortlist(id).subscribe(res => {
      this.message.set(res.message);
      this.compareIds.update(ids => ids.filter(x => x !== id));

      const current = this.pagedResults();
      if (!current) {
        return;
      }
      const remaining = current.items.filter(x => x.profile.id !== id);
      if (remaining.length === 0 && current.page > 1) {
        this.runScopedSearch(current.page - 1);
      } else {
        const nextTotal = Math.max(0, current.totalCount - 1);
        const nextPages = nextTotal === 0 ? 0 : Math.ceil(nextTotal / current.pageSize);
        this.pagedResults.set({
          ...current,
          items: remaining,
          totalCount: nextTotal,
          totalPages: nextPages
        });
      }
    });
  }

  private clearFilterState(): void {
    this.idForm.reset({ profileId: '' });
    this.filterForm.reset({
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
  }

  private buildRequest(page: number): SearchProfilesRequest {
    const v = this.filterForm.getRawValue();
    return {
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

  private executeScopedSearch(request: SearchProfilesRequest): void {
    const activeTab = this.tab();
    if (activeTab !== 'shortlist' && activeTab !== 'viewed') {
      return;
    }
    this.loading.set(true);
    const call$ = activeTab === 'shortlist'
      ? this.interactionService.searchShortlist(request)
      : this.interactionService.searchViewed(request);

    call$.subscribe({
      next: res => {
        if (this.tab() !== activeTab) {
          return;
        }
        this.pagedResults.set(res);
        this.loading.set(false);
      },
      error: () => {
        if (this.tab() === activeTab) {
          this.loading.set(false);
        }
      }
    });
  }

  private loadTab(tab: MatchesTab): void {
    if (tab === 'shortlist' || tab === 'viewed') {
      this.runScopedSearch(1);
      return;
    }

    this.loading.set(true);
    if (tab === 'compare') {
      if (this.compareIds().length < 2) {
        this.compared.set([]);
        this.loading.set(false);
        return;
      }
      this.interactionService.compareProfiles(this.compareIds()).subscribe(res => {
        this.compared.set(res);
        this.loading.set(false);
      });
    }
  }
}
