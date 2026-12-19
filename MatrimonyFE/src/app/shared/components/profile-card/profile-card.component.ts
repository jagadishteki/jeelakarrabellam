import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProfileSummary } from '../../../core/models/profile.models';
import { ProfileSearchService } from '../../../core/services/profile-search.service';
import { PhotoGalleryService } from '../../../core/services/photo-gallery.service';

@Component({
  selector: 'app-profile-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (variant === 'detailed') {
      <article class="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-brand-200 hover:shadow-md">
        <!-- Card Header -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
          <div class="flex min-w-0 items-center gap-2.5">
            <span class="shrink-0 rounded bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">
              {{ profile.id }}
            </span>
            <h3 class="truncate text-base font-bold text-slate-900">
              {{ profile.surName }} {{ profile.name }}
            </h3>
            @if (isUnlocked || profile.isUnlocked) {
              <span class="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                <svg class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M14.5 1A4.5 4.5 0 0 0 10 5.5V9H3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1.5V5.5a3 3 0 1 1 6 0v2.75a.75.75 0 0 0 1.5 0V5.5A4.5 4.5 0 0 0 14.5 1Z" clip-rule="evenodd" />
                </svg>
                Unlocked
              </span>
            }
          </div>
          <div class="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-600">
            @if (profile.ageYears) {
              <span>{{ profile.ageYears }} yrs</span>
            }
            @if (profile.height) {
              <span class="text-slate-300">|</span>
              <span>{{ profile.height }}</span>
            }
          </div>
        </div>

        <!-- Card Body -->
        <div class="flex flex-col gap-4 p-4 sm:flex-row">
          <div class="relative h-40 w-32 shrink-0 self-center overflow-hidden rounded-xl bg-brand-50 sm:self-start">
            @if (photoUrl() && !imageFailed()) {
              <button
                type="button"
                (click)="openGallery($event)"
                [attr.aria-label]="'View photos of ' + profile.id"
                title="Click to view photos"
                class="group/img relative block h-full w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <img [src]="photoUrl()" [alt]="profile.id" (error)="imageFailed.set(true)"
                     class="h-full w-full object-cover transition duration-200 group-hover/img:scale-105" />
                @if ((profile.photoUrls?.length ?? 0) > 1) {
                  <span class="absolute bottom-1.5 right-1.5 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {{ profile.photoUrls!.length }} photos
                  </span>
                }
              </button>
            } @else {
              <div class="flex h-full w-full flex-col items-center justify-center text-center">
                <span class="font-serif text-2xl font-bold text-brand-700">
                  {{ (profile.name || profile.surName || 'JB').slice(0, 2).toUpperCase() }}
                </span>
                @if (profile.isPhotoProtected) {
                  <span class="mt-1 text-[10px] font-semibold text-brand-600">Photo Protected</span>
                }
              </div>
            }
          </div>

          <dl class="grid min-w-0 flex-1 grid-cols-1 gap-x-5 gap-y-2 text-xs sm:grid-cols-2">
            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Caste / Sub-Caste</dt>
              <dd class="mt-0.5 truncate font-semibold text-brand-700">
                {{ profile.caste || 'N/A' }}@if (profile.subCaste) { <span> &middot; {{ profile.subCaste }}</span> }
              </dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Marital Status</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">{{ profile.maritalStatus || 'N/A' }}</dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Date of Birth</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">
                {{ formatDob(profile.dob) || 'N/A' }}@if (profile.ageYears) { <span class="text-slate-500"> ({{ profile.ageYears }} yrs)</span> }
              </dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Gothram</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">{{ profile.gothram || 'N/A' }}</dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Star / Padam</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">
                {{ profile.star || 'N/A' }}@if (profile.padam) { <span> &middot; Padam {{ profile.padam }}</span> }
              </dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Qualification</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">{{ profile.qualification || 'N/A' }}</dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Occupation</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">{{ profile.occupation || 'N/A' }}</dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Income</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">
                @if (profile.income > 0) {
                  Rs. {{ profile.income | number }}
                } @else {
                  Not Specified
                }
              </dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">City / Residence</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">{{ profile.city || 'N/A' }}</dd>
            </div>

            <div class="min-w-0">
              <dt class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Native District</dt>
              <dd class="mt-0.5 truncate font-medium text-slate-800">{{ profile.nativeDistrict || 'N/A' }}</dd>
            </div>
          </dl>
        </div>

        <!-- Card Footer -->
        <div class="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
          @if (photoUrl() && !imageFailed() && !profile.isPhotoProtected) {
            <button type="button"
                    (click)="openGallery($event)"
                    class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
              View Photos
            </button>
          }
          <a [routerLink]="['/profiles', profile.id]"
             target="_blank"
             rel="noopener noreferrer"
             class="rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700">
            View Full Profile
          </a>
        </div>
      </article>
    } @else {
      <article class="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md">
        <div class="flex gap-4 p-4">
          <div class="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-brand-50">
            @if (photoUrl() && !imageFailed()) {
              <button
                type="button"
                (click)="openGallery($event)"
                [attr.aria-label]="'View photos of ' + profile.id"
                title="Click to view photos"
                class="group/img relative block h-full w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <img [src]="photoUrl()" [alt]="profile.id" (error)="imageFailed.set(true)"
                     class="h-full w-full object-cover transition duration-200 group-hover/img:scale-105" />
                @if ((profile.photoUrls?.length ?? 0) > 1) {
                  <span class="absolute bottom-1 right-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {{ profile.photoUrls!.length }}
                  </span>
                }
              </button>
            } @else {
              <div class="flex h-full w-full flex-col items-center justify-center text-center">
                <span class="font-serif text-xl font-bold text-brand-700">
                  {{ (profile.name || profile.surName || 'JB').slice(0, 2).toUpperCase() }}
                </span>
                @if (profile.isPhotoProtected) {
                  <span class="mt-0.5 text-[10px] font-semibold text-brand-600">Protected</span>
                }
              </div>
            }
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="rounded bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                  {{ profile.id }}
                </span>
                @if (isUnlocked || profile.isUnlocked) {
                  <span class="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    Unlocked
                  </span>
                }
              </div>
              @if (profile.ageYears) {
                <span class="text-xs font-semibold text-slate-600">{{ profile.ageYears }} yrs</span>
              }
            </div>

            <h3 class="mt-1.5 truncate text-base font-bold text-slate-900">
              {{ profile.surName }} {{ profile.name }}
            </h3>

            <p class="mt-0.5 truncate text-xs font-medium text-brand-700">
              {{ profile.caste || 'Caste N/A' }}
              @if (profile.subCaste) {
                <span> &middot; {{ profile.subCaste }}</span>
              }
            </p>

            <p class="mt-1 text-xs text-slate-600">
              @if (profile.height) {
                <span>{{ profile.height }}</span>
              }
              @if (profile.maritalStatus) {
                <span> &middot; {{ profile.maritalStatus }}</span>
              }
            </p>
          </div>
        </div>

        <div class="mt-auto border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
          <p class="truncate font-medium text-slate-700">
            {{ profile.qualification || 'Education N/A' }}
            @if (profile.occupation) {
              <span> &middot; {{ profile.occupation }}</span>
            }
          </p>
          <div class="mt-2 flex items-center justify-between gap-2">
            <span class="truncate text-slate-500">
              @if (profile.income > 0) {
                <span>Rs. {{ profile.income | number }} &middot; </span>
              }
              {{ profile.nativeDistrict || profile.city || 'Location N/A' }}
            </span>
            <a [routerLink]="['/profiles', profile.id]"
               target="_blank"
               rel="noopener noreferrer"
               class="shrink-0 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700">
              View Profile
            </a>
          </div>
        </div>
      </article>
    }
  `
})
export class ProfileCardComponent {
  private readonly searchService = inject(ProfileSearchService);
  private readonly photoGallery = inject(PhotoGalleryService);

  @Input({ required: true }) profile!: ProfileSummary;
  @Input() variant: 'compact' | 'detailed' = 'compact';
  @Input() isUnlocked = false;
  readonly imageFailed = signal(false);

  photoUrl(): string | null {
    return this.searchService.resolveMediaUrl(this.profile.thumbnailUrl);
  }

  formatDob(dob?: string | null): string | null {
    if (!dob) {
      return null;
    }
    const parts = dob.split('-');
    if (parts.length !== 3) {
      return dob;
    }
    const [year, month, day] = parts;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const mIdx = Number(month) - 1;
    if (mIdx < 0 || mIdx > 11) {
      return dob;
    }
    return `${day} ${months[mIdx]} ${year}`;
  }

  openGallery(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.profile.isPhotoProtected) {
      return;
    }
    this.photoGallery.open({
      profileId: this.profile.id,
      profileName: `${this.profile.surName} ${this.profile.name}`.trim(),
      photoUrls: this.profile.photoUrls,
      fallbackThumbnailUrl: this.profile.thumbnailUrl,
      initialIndex: 0
    });
  }
}
