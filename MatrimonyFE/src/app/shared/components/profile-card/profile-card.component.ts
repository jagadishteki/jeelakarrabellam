import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProfileSummary } from '../../../core/models/profile.models';
import { ProfileSearchService } from '../../../core/services/profile-search.service';

@Component({
  selector: 'app-profile-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article class="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md">
      <div class="flex gap-4 p-4">
        <div class="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-brand-50">
          @if (photoUrl() && !imageFailed()) {
            <img [src]="photoUrl()" [alt]="profile.id" (error)="imageFailed.set(true)"
                 class="h-full w-full object-cover" />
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
            <span class="rounded bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
              {{ profile.id }}
            </span>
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
             class="shrink-0 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700">
            View Profile
          </a>
        </div>
      </div>
    </article>
  `
})
export class ProfileCardComponent {
  private readonly searchService = inject(ProfileSearchService);

  @Input({ required: true }) profile!: ProfileSummary;
  readonly imageFailed = signal(false);

  photoUrl(): string | null {
    return this.searchService.resolveMediaUrl(this.profile.thumbnailUrl);
  }
}
