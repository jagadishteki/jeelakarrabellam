import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProfileSummary, SidebarFeaturedProfilesResponse } from '../../../core/models/profile.models';
import { ProfileSearchService } from '../../../core/services/profile-search.service';
import { PhotoGalleryService } from '../../../core/services/photo-gallery.service';

@Component({
  selector: 'app-featured-profiles-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="rounded-2xl border border-gold-400/40 bg-white p-4 shadow-sm">
      <div class="mb-3 flex items-center justify-between border-b border-brand-100 pb-2.5">
        <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">
          {{ sidebarFeatured?.title || 'Featured Profiles' }}
        </h2>
        @if (sidebarFeatured; as sf) {
          @if (sf.items.length > 0) {
            <span class="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
              {{ sf.items.length }}
            </span>
          }
        }
      </div>

      @if (loading) {
        <p class="py-6 text-center text-xs text-slate-500">Loading featured profiles...</p>
      } @else if ((sidebarFeatured?.items?.length ?? 0) === 0) {
        <p class="py-6 text-center text-xs text-slate-500">No featured profiles available right now.</p>
      } @else {
        <div class="space-y-3">
          @for (fp of sidebarFeatured!.items; track fp.id) {
            <article class="overflow-hidden rounded-xl border border-amber-200/80 bg-amber-50/40 p-3 transition hover:border-brand-300 hover:bg-amber-50/70">
              <div class="flex gap-3">
                <div class="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                  @if (photoUrl(fp) && !failedIds().has(fp.id)) {
                    <button
                      type="button"
                      (click)="openGallery(fp, $event)"
                      [attr.aria-label]="'View photos of ' + fp.id"
                      title="Click to view photos"
                      class="block h-full w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <img [src]="photoUrl(fp)" [alt]="fp.id" (error)="markImageFailed(fp.id)"
                           class="h-full w-full object-cover" />
                    </button>
                  } @else {
                    <div class="flex h-full w-full items-center justify-center font-serif text-sm font-bold text-brand-700">
                      {{ (fp.name || fp.surName || 'JB').slice(0, 2).toUpperCase() }}
                    </div>
                  }
                </div>

                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-1">
                    <span class="truncate text-xs font-bold text-brand-700">{{ fp.id }}</span>
                    @if (fp.ageYears) {
                      <span class="shrink-0 text-[11px] font-semibold text-slate-600">{{ fp.ageYears }} yrs</span>
                    }
                  </div>
                  <h3 class="mt-0.5 truncate text-xs font-bold text-slate-900">
                    {{ fp.surName }} {{ fp.name }}
                  </h3>
                  <p class="mt-1 line-clamp-3 text-[11px] leading-snug text-slate-600">
                    {{ formatMeta(fp) }}
                  </p>
                </div>
              </div>

              <div class="mt-2.5 flex justify-end">
                <a [routerLink]="['/profiles', fp.id]"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="rounded bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-brand-700">
                  Details
                </a>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `
})
export class FeaturedProfilesSidebarComponent {
  private readonly searchService = inject(ProfileSearchService);
  private readonly photoGallery = inject(PhotoGalleryService);

  @Input() sidebarFeatured: SidebarFeaturedProfilesResponse | null = null;
  @Input() loading = false;

  readonly failedIds = signal<Set<string>>(new Set());

  photoUrl(profile: ProfileSummary): string | null {
    return this.searchService.resolveMediaUrl(profile.thumbnailUrl);
  }

  markImageFailed(id: string): void {
    const next = new Set(this.failedIds());
    next.add(id);
    this.failedIds.set(next);
  }

  openGallery(profile: ProfileSummary, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (profile.isPhotoProtected) {
      return;
    }
    this.photoGallery.open({
      profileId: profile.id,
      profileName: `${profile.surName} ${profile.name}`.trim(),
      photoUrls: profile.photoUrls,
      fallbackThumbnailUrl: profile.thumbnailUrl,
      initialIndex: 0
    });
  }

  formatMeta(profile: ProfileSummary): string {
    const parts: string[] = [];
    if (profile.star) {
      parts.push(profile.star);
    }
    if (profile.height) {
      parts.push(profile.height);
    }
    if (profile.qualification) {
      parts.push(profile.qualification);
    }
    if (profile.occupation) {
      parts.push(profile.occupation);
    }
    if (profile.income > 0) {
      parts.push(`Rs. ${profile.income.toLocaleString('en-IN')}`);
    }
    return parts.join(' | ') || profile.caste || 'Profile details';
  }
}
