import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LookupService } from '../../core/services/lookup.service';
import { ProfileSearchService } from '../../core/services/profile-search.service';
import { AllLookups, CasteLookup, HealthStatus } from '../../core/models/lookup.models';
import { FeaturedProfilesResponse } from '../../core/models/profile.models';
import { SuccessStory } from '../../core/models/admin.models';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ProfileCardComponent } from '../../shared/components/profile-card/profile-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ProfileCardComponent],
  template: `
    <section class="relative overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600 text-white">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div class="grid items-center gap-12 lg:grid-cols-12">
          <div class="lg:col-span-6">
            <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400 ring-1 ring-white/20">
              Trusted Telugu Matrimony
            </span>
            <h1 class="mt-4 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              Find Your Perfect Life Partner With Confidence
            </h1>
            <p class="mt-4 text-base text-brand-100 sm:text-lg">
              Verified profiles across Telugu communities worldwide. Simple, transparent plans starting at 25 profiles for Rs. 500.
            </p>
            <div class="mt-8 flex flex-wrap gap-4">
              <a routerLink="/register"
                 class="rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-gold-400">
                Create Free Profile
              </a>
              <a routerLink="/search"
                 class="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
                Browse Profiles
              </a>
            </div>
          </div>

          <div class="lg:col-span-6">
            <div class="rounded-2xl bg-white p-6 text-slate-800 shadow-2xl sm:p-8">
              <h2 class="font-serif text-2xl font-bold text-brand-700">Quick Match Search</h2>
              <p class="mt-1 text-sm text-slate-500">Filter by gender, religion, and caste from live master data.</p>

              <form [formGroup]="searchForm" (ngSubmit)="onSearch()" class="mt-6 space-y-4">
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    I am looking for
                  </label>
                  <select formControlName="gender"
                          class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200">
                    <option value="">Select Bride or Groom</option>
                    <option value="F">Bride</option>
                    <option value="M">Groom</option>
                  </select>
                </div>

                <div class="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Religion
                    </label>
                    <select formControlName="religionId" (change)="onReligionChange()"
                            class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200">
                      <option value="">All Religions</option>
                      @for (r of lookups()?.religions ?? []; track r.id) {
                        <option [value]="r.id">{{ r.name }}</option>
                      }
                    </select>
                  </div>

                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Caste
                    </label>
                    <select formControlName="casteId"
                            class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200">
                      <option value="">{{ loadingCastes() ? 'Loading...' : 'All Castes' }}</option>
                      @for (c of castes(); track c.id) {
                        <option [value]="c.id">{{ c.name }}</option>
                      }
                    </select>
                  </div>
                </div>

                <button type="submit"
                        class="w-full rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-700">
                  Find Matches
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>

    @if (featured(); as fp) {
      <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        @if (fp.brides.length > 0) {
          <div>
            <div class="flex items-center justify-between">
              <h2 class="font-serif text-2xl font-bold text-slate-900">Featured Brides</h2>
              <a routerLink="/search" [queryParams]="{ gender: 'F' }"
                 class="text-sm font-semibold text-brand-600 hover:underline">View all brides &rarr;</a>
            </div>
            <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              @for (p of fp.brides; track p.id) {
                <app-profile-card [profile]="p" />
              }
            </div>
          </div>
        }

        @if (fp.grooms.length > 0) {
          <div class="mt-12">
            <div class="flex items-center justify-between">
              <h2 class="font-serif text-2xl font-bold text-slate-900">Featured Grooms</h2>
              <a routerLink="/search" [queryParams]="{ gender: 'M' }"
                 class="text-sm font-semibold text-brand-600 hover:underline">View all grooms &rarr;</a>
            </div>
            <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              @for (p of fp.grooms; track p.id) {
                <app-profile-card [profile]="p" />
              }
            </div>
          </div>
        }
      </section>
    }

    <section class="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
      @if (stories().length > 0) {
        <div class="mb-10">
          <h2 class="font-serif text-2xl font-bold text-slate-900">Recent Success Stories</h2>
          <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            @for (st of stories().slice(0, 4); track st.sno) {
              <div class="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wider text-brand-700">Married Couple</p>
                <p class="mt-1 text-sm font-bold text-slate-900">{{ st.groomId }} &amp; {{ st.brideId }}</p>
                <p class="mt-1 text-xs text-slate-500">{{ st.district1 }} &middot; {{ st.district2 }}</p>
                @if (st.marriageDate) {
                  <p class="mt-2 text-xs font-semibold text-emerald-700">{{ st.marriageDate }}</p>
                }
              </div>
            }
          </div>
        </div>
      }

      <div class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-500">System Connection</h3>
          @if (health()) {
            <p class="mt-1 text-sm text-slate-700">
              API: <span class="font-semibold text-emerald-700">{{ health()?.status }}</span> &middot;
              SQL Server: <span class="font-semibold text-emerald-700">{{ health()?.database }}</span>
              @if (health()?.profileCount != null) {
                <span> &middot; Migrated Profiles: <span class="font-bold text-brand-700">{{ health()?.profileCount | number }}</span></span>
              }
            </p>
          } @else if (healthError()) {
            <p class="mt-1 text-sm text-amber-700">
              Start MatrimonyAPI to connect live SQL Server data ({{ healthError() }}).
            </p>
          } @else {
            <p class="mt-1 text-sm text-slate-500">Checking backend connectivity...</p>
          }
        </div>
        <span class="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          Angular 18 + .NET 10 + SQL Server
        </span>
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly lookupService = inject(LookupService);
  private readonly profileSearch = inject(ProfileSearchService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  readonly lookups = signal<AllLookups | null>(null);
  readonly castes = signal<CasteLookup[]>([]);
  readonly loadingCastes = signal(false);
  readonly featured = signal<FeaturedProfilesResponse | null>(null);
  readonly stories = signal<SuccessStory[]>([]);
  readonly health = signal<HealthStatus | null>(null);
  readonly healthError = signal<string | null>(null);

  readonly searchForm = this.fb.nonNullable.group({
    gender: [''],
    religionId: [''],
    casteId: ['']
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.lookupService.getAllLookups().subscribe({
      next: data => this.lookups.set(data),
      error: () => this.healthError.set('API unreachable at configured endpoint')
    });

    this.profileSearch.getFeatured().subscribe({
      next: fp => this.featured.set(fp)
    });

    this.http.get<SuccessStory[]>(`${environment.apiUrl}/success-stories`).subscribe({
      next: list => this.stories.set(list)
    });

    this.lookupService.getHealth().subscribe({
      next: status => this.health.set(status),
      error: err => this.healthError.set(err?.message || 'Unable to reach /api/health')
    });
  }

  onReligionChange(): void {
    const religionRaw = this.searchForm.controls.religionId.value;
    this.searchForm.controls.casteId.setValue('');

    if (!religionRaw) {
      this.castes.set([]);
      return;
    }

    this.loadingCastes.set(true);
    this.lookupService.getCastes(Number(religionRaw)).subscribe({
      next: list => {
        this.castes.set(list);
        this.loadingCastes.set(false);
      },
      error: () => this.loadingCastes.set(false)
    });
  }

  onSearch(): void {
    const { gender, religionId, casteId } = this.searchForm.getRawValue();
    this.router.navigate(['/search'], {
      queryParams: {
        gender: gender || null,
        religionId: religionId || null,
        casteId: casteId || null
      }
    });
  }
}
