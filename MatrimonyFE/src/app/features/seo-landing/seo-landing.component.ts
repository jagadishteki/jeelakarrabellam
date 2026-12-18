import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LookupService } from '../../core/services/lookup.service';
import { ProfileSearchService } from '../../core/services/profile-search.service';
import { AuthService } from '../../core/services/auth.service';
import { PagedResult, ProfileSummary } from '../../core/models/profile.models';
import { ProfileCardComponent } from '../../shared/components/profile-card/profile-card.component';

@Component({
  selector: 'app-seo-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, ProfileCardComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="rounded-2xl bg-gradient-to-r from-brand-800 to-brand-600 p-8 text-white shadow-lg">
        <span class="text-xs font-semibold uppercase tracking-widest text-gold-400">Telugu Matrimony Directory</span>
        <h1 class="mt-2 font-serif text-3xl font-bold sm:text-4xl">{{ heading() }}</h1>
        <p class="mt-2 max-w-2xl text-sm text-brand-100">{{ subtitle() }}</p>
        <div class="mt-5 flex flex-wrap gap-3">
          @if (!auth.isAuthenticated()) {
            <a routerLink="/register" class="rounded-xl bg-gold-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-gold-400">
              Register Free
            </a>
          }
          <a routerLink="/search" [queryParams]="{ gender: genderFilter() || null, casteId: casteId() || null }"
             class="rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20">
            Open Advanced Filters
          </a>
        </div>
      </div>

      <div class="mt-8">
        @if (loading()) {
          <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading matching profiles...
          </div>
        } @else {
          @if (results(); as res) {
            <p class="mb-4 text-sm text-slate-600">
              Showing <strong>{{ res.items.length }}</strong> of <strong>{{ res.totalCount | number }}</strong> verified profiles
            </p>
            <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              @for (p of res.items; track p.id) {
                <app-profile-card [profile]="p" />
              } @empty {
                <div class="col-span-3 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  No profiles matched this category filter yet. <a routerLink="/search" class="font-semibold text-brand-600 hover:underline">Search all profiles</a>
                </div>
              }
            </div>
          }
        }
      </div>
    </div>
  `
})
export class SeoLandingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly lookupService = inject(LookupService);
  private readonly searchService = inject(ProfileSearchService);
  readonly auth = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly heading = signal('Telugu Matrimony Profiles');
  readonly subtitle = signal('Verified brides and grooms across Andhra Pradesh, Telangana, and worldwide.');
  readonly genderFilter = signal<string>('');
  readonly casteId = signal<number | undefined>(undefined);
  readonly loading = signal(true);
  readonly results = signal<PagedResult<ProfileSummary> | null>(null);

  ngOnInit(): void {
    const mode = (this.route.snapshot.data['gender'] as string) ?? '';
    const casteSlug = this.route.snapshot.paramMap.get('caste') ?? '';
    const citySlug = this.route.snapshot.paramMap.get('city') ?? '';

    const casteLabel = this.formatSlug(casteSlug);
    const cityLabel = this.formatSlug(citySlug);
    const roleLabel = mode === 'F' ? 'Brides' : mode === 'M' ? 'Grooms' : 'Brides & Grooms';

    const fullTitle = [casteLabel, roleLabel, cityLabel ? `in ${cityLabel}` : '']
      .filter(Boolean)
      .join(' ');

    this.heading.set(fullTitle || 'Telugu Matrimony Profiles');
    this.subtitle.set(
      `Browse verified ${fullTitle.toLowerCase()} on Jeelakarrabellam.com. Free registration and transparent plans.`
    );
    this.genderFilter.set(mode);

    this.titleService.setTitle(`${fullTitle} - Jeelakarrabellam Telugu Matrimony`);
    this.metaService.updateTag({
      name: 'description',
      content: `${fullTitle} - Trusted Telugu Matrimony portal connecting verified families.`
    });

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.lookupService.getCastes().subscribe(castes => {
      const normalized = casteSlug.toLowerCase().replace(/-/g, ' ');
      const matched = castes.find(c => c.name.toLowerCase() === normalized);
      this.casteId.set(matched?.id);

      this.searchService.search({
        gender: mode || undefined,
        casteId: matched?.id,
        city: cityLabel || undefined,
        hasPhoto: true,
        page: 1,
        pageSize: 12
      }).subscribe({
        next: res => {
          this.results.set(res);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    });
  }

  private formatSlug(slug: string): string {
    return slug
      .split('-')
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }
}
