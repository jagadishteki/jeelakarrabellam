import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LookupService } from '../../core/services/lookup.service';
import { ProfileSearchService } from '../../core/services/profile-search.service';
import { AuthService } from '../../core/services/auth.service';
import { QuickSearchLookupsData } from '../../core/resolvers/quick-search-lookups.resolver';
import { AllLookups, CasteLookup } from '../../core/models/lookup.models';
import { FeaturedProfilesResponse, ProfileSummary } from '../../core/models/profile.models';
import { SuccessStory } from '../../core/models/admin.models';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface CategoryLink {
  label: string;
  slug: string;
}

interface LegacySuccessStory {
  image: string;
  title: string;
  body: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <!-- Hero Banner (Legacy style with full-bleed wedding photo + bottom search bar) -->
    <section
      class="relative flex min-h-[540px] flex-col justify-between bg-cover bg-top text-white lg:min-h-[600px]"
      style="background-image: url('/images/home_bnr.jpg');"
    >
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/40 via-black/15 to-transparent"></div>

      <!-- Hero Headline & CTA -->
      <div class="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-12 sm:px-6 lg:px-8">
        <div class="max-w-md rounded-2xl border border-white/15 bg-black/35 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
          <span class="inline-flex items-center rounded-full border border-gold-400/40 bg-brand-700/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-gold-400">
            Trusted Telugu Matrimony
          </span>

          <h1 class="mt-4 font-serif leading-tight text-white">
            <span class="block text-3xl font-bold tracking-tight sm:text-4xl">
              25 Profiles
            </span>
            <span class="mt-1 flex items-baseline gap-2.5">
              <span class="text-4xl font-extrabold tracking-tight text-gold-400 drop-shadow sm:text-5xl">
                &#8377;500
              </span>
              <span class="text-lg font-semibold uppercase tracking-widest text-white/90 sm:text-xl">
                Only
              </span>
            </span>
          </h1>

          <p class="mt-3 text-xs font-medium tracking-wide text-white/85 sm:text-sm">
            Verified Telugu profiles &middot; 1-year validity &middot; Transparent pricing
          </p>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            @if (!auth.isAuthenticated()) {
              <a
                routerLink="/register"
                class="inline-block rounded-lg border border-gold-400/60 bg-brand-600 px-6 py-2.5 text-sm font-bold tracking-wide text-white shadow-lg transition hover:bg-brand-500"
              >
                Create Your Profile
              </a>
            } @else {
              <a
                routerLink="/search"
                class="inline-block rounded-lg border border-gold-400/60 bg-brand-600 px-6 py-2.5 text-sm font-bold tracking-wide text-white shadow-lg transition hover:bg-brand-500"
              >
                Browse Profiles
              </a>
            }
            <a
              routerLink="/plans"
              class="inline-block rounded-lg border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              View Plan
            </a>
          </div>
        </div>
      </div>

      <!-- Bottom Translucent Horizontal Quick Search Bar -->
      <div class="relative z-10 w-full bg-black/45 py-6 backdrop-blur-[2px]">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <form
            [formGroup]="searchForm"
            (ngSubmit)="onSearch()"
            class="flex flex-wrap items-end justify-center gap-4 lg:gap-5"
          >
            @if (!auth.isAuthenticated()) {
              <div class="flex min-w-[180px] flex-1 flex-col sm:flex-initial">
                <label class="mb-1 text-xs italic text-white/90">I am looking for :</label>
                <select
                  formControlName="gender"
                  class="w-full bg-white px-3 py-2 text-xs text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 sm:w-44"
                >
                  <option value="">* Select Gender</option>
                  <option value="F">Bride</option>
                  <option value="M">Groom</option>
                </select>
              </div>
            }

            <div class="flex min-w-[180px] flex-1 flex-col sm:flex-initial">
              <label class="mb-1 text-xs italic text-white/90">Religion</label>
              <select
                formControlName="religionId"
                (change)="onReligionChange()"
                class="w-full bg-white px-3 py-2 text-xs text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 sm:w-48"
              >
                <option value="">Select Religion</option>
                @for (r of lookups()?.religions ?? []; track r.id) {
                  <option [value]="r.id">{{ r.name }}</option>
                }
              </select>
            </div>

            <div class="flex min-w-[180px] flex-1 flex-col sm:flex-initial">
              <label class="mb-1 text-xs italic text-white/90">Caste</label>
              <select
                formControlName="casteId"
                class="w-full bg-white px-3 py-2 text-xs text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 sm:w-52"
              >
                <option value="">{{ loadingCastes() ? 'Loading...' : 'Select Caste' }}</option>
                @for (c of castes(); track c.id) {
                  <option [value]="c.id">{{ c.name }}</option>
                }
              </select>
            </div>

            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                class="border border-white bg-transparent px-5 py-2 text-xs font-semibold tracking-wide text-white transition hover:bg-brand-500 hover:border-brand-500"
              >
                Find Matches
              </button>
              <a
                routerLink="/search"
                class="border border-white bg-transparent px-5 py-2 text-xs font-semibold tracking-wide text-white transition hover:bg-white hover:text-slate-900"
              >
                Advanced Search
              </a>
            </div>
          </form>
        </div>
      </div>
    </section>

    <!-- Featured Profiles Section (Legacy horizontal portrait carousels: one for Brides, one for Grooms) -->
    @if (featured(); as fp) {
      @if (fp.brides.length > 0 || fp.grooms.length > 0) {
        <section class="bg-white py-14">
          <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 class="text-center font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
              Featured Profiles
            </h2>
            <div class="my-5 flex items-center justify-center gap-2">
              <span class="h-0.5 w-8 bg-slate-200"></span>
              <span class="flex items-center">
                <svg class="h-4 w-4 text-brand-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
                <svg class="-ml-2 h-4 w-4 text-slate-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </span>
              <span class="h-0.5 w-8 bg-slate-200"></span>
            </div>

            <!-- Featured Brides Carousel -->
            @if (fp.brides.length > 0) {
              <div class="mt-8">
                <div class="mb-4 flex items-center justify-between">
                  <h3 class="font-serif text-xl font-bold text-slate-900">Featured Brides</h3>
                  <a routerLink="/search" [queryParams]="{ gender: 'F' }"
                     class="text-xs font-semibold text-brand-600 hover:underline">View all brides &rarr;</a>
                </div>

                <div class="relative flex items-center">
                  <button
                    type="button"
                    (click)="scrollCarousel(bridesTrack, -1)"
                    aria-label="Scroll featured brides left"
                    class="z-10 flex h-10 w-8 shrink-0 items-center justify-center text-brand-500 transition hover:text-brand-700"
                  >
                    <svg class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>

                  <div
                    #bridesTrack
                    class="no-scrollbar flex flex-1 gap-3 overflow-x-auto scroll-smooth px-1 py-1"
                  >
                    @for (p of fp.brides; track p.id) {
                      <a
                        [routerLink]="['/profiles', p.id]"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="group w-[178px] shrink-0 text-center sm:w-[186px]"
                      >
                        <div class="relative h-56 w-full overflow-hidden border border-slate-200 bg-brand-50">
                          @if (featuredPhotoUrl(p) && !failedPhotoIds().has(p.id)) {
                            <img
                              [src]="featuredPhotoUrl(p)"
                              [alt]="p.id"
                              (error)="markPhotoFailed(p.id)"
                              class="h-full w-full object-cover object-top transition duration-500 group-hover:scale-110"
                            />
                          } @else {
                            <div class="flex h-full w-full items-center justify-center font-serif text-2xl font-bold text-brand-700">
                              {{ (p.name || p.surName || 'JB').slice(0, 2).toUpperCase() }}
                            </div>
                          }
                          <div class="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition duration-300 group-hover:opacity-100">
                            <span class="border border-white px-3 py-1 text-xs font-semibold tracking-wide text-white">
                              About Her
                            </span>
                          </div>
                        </div>
                        <p class="mt-2.5 text-xs font-semibold leading-snug text-slate-900 transition group-hover:text-brand-600">
                          {{ formatAgeIncome(p) }}
                        </p>
                        <p class="truncate text-xs text-slate-600">
                          {{ p.caste || p.id }}
                        </p>
                      </a>
                    }
                  </div>

                  <button
                    type="button"
                    (click)="scrollCarousel(bridesTrack, 1)"
                    aria-label="Scroll featured brides right"
                    class="z-10 flex h-10 w-8 shrink-0 items-center justify-center text-brand-500 transition hover:text-brand-700"
                  >
                    <svg class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            }

            <!-- Featured Grooms Carousel -->
            @if (fp.grooms.length > 0) {
              <div class="mt-12">
                <div class="mb-4 flex items-center justify-between">
                  <h3 class="font-serif text-xl font-bold text-slate-900">Featured Grooms</h3>
                  <a routerLink="/search" [queryParams]="{ gender: 'M' }"
                     class="text-xs font-semibold text-brand-600 hover:underline">View all grooms &rarr;</a>
                </div>

                <div class="relative flex items-center">
                  <button
                    type="button"
                    (click)="scrollCarousel(groomsTrack, -1)"
                    aria-label="Scroll featured grooms left"
                    class="z-10 flex h-10 w-8 shrink-0 items-center justify-center text-brand-500 transition hover:text-brand-700"
                  >
                    <svg class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>

                  <div
                    #groomsTrack
                    class="no-scrollbar flex flex-1 gap-3 overflow-x-auto scroll-smooth px-1 py-1"
                  >
                    @for (p of fp.grooms; track p.id) {
                      <a
                        [routerLink]="['/profiles', p.id]"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="group w-[178px] shrink-0 text-center sm:w-[186px]"
                      >
                        <div class="relative h-56 w-full overflow-hidden border border-slate-200 bg-brand-50">
                          @if (featuredPhotoUrl(p) && !failedPhotoIds().has(p.id)) {
                            <img
                              [src]="featuredPhotoUrl(p)"
                              [alt]="p.id"
                              (error)="markPhotoFailed(p.id)"
                              class="h-full w-full object-cover object-top transition duration-500 group-hover:scale-110"
                            />
                          } @else {
                            <div class="flex h-full w-full items-center justify-center font-serif text-2xl font-bold text-brand-700">
                              {{ (p.name || p.surName || 'JB').slice(0, 2).toUpperCase() }}
                            </div>
                          }
                          <div class="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition duration-300 group-hover:opacity-100">
                            <span class="border border-white px-3 py-1 text-xs font-semibold tracking-wide text-white">
                              About Him
                            </span>
                          </div>
                        </div>
                        <p class="mt-2.5 text-xs font-semibold leading-snug text-slate-900 transition group-hover:text-brand-600">
                          {{ formatAgeIncome(p) }}
                        </p>
                        <p class="truncate text-xs text-slate-600">
                          {{ p.caste || p.id }}
                        </p>
                      </a>
                    }
                  </div>

                  <button
                    type="button"
                    (click)="scrollCarousel(groomsTrack, 1)"
                    aria-label="Scroll featured grooms right"
                    class="z-10 flex h-10 w-8 shrink-0 items-center justify-center text-brand-500 transition hover:text-brand-700"
                  >
                    <svg class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            }
          </div>
        </section>
      }
    }

    <!-- Brides & Grooms Category Directory Band (Warm legacy bg.jpg backdrop) -->
    <section
      class="bg-cover bg-top py-14"
      style="background-image: url('/images/bg.jpg');"
    >
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="grid gap-6 md:grid-cols-2">
          <!-- Brides Category -->
          <div class="bg-white p-6 shadow-sm sm:p-8">
            <h2 class="font-serif text-2xl font-bold text-slate-900">Brides Category - Telugu Matrimony</h2>

            <h3 class="mt-5 text-sm font-bold uppercase tracking-wider text-brand-700">By Caste</h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              @for (c of categoryCastes; track c.slug; let last = $last) {
                <a [routerLink]="['/brides', c.slug]" class="hover:text-brand-600 hover:underline">{{ c.label }}</a>
                @if (!last) { <span class="mx-1 text-slate-300">|</span> }
              }
            </p>

            <h3 class="mt-5 text-sm font-bold uppercase tracking-wider text-brand-700">By Profession</h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              @for (prof of categoryProfessions; track prof; let last = $last) {
                <a
                  routerLink="/search"
                  [queryParams]="professionQueryParams('F', prof)"
                  class="hover:text-brand-600 hover:underline"
                >{{ prof }}</a>
                @if (!last) { <span class="mx-1 text-slate-300">|</span> }
              }
            </p>

            <h3 class="mt-5 text-sm font-bold uppercase tracking-wider text-brand-700">By City</h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              @for (city of categoryCities; track city.slug; let last = $last) {
                <a [routerLink]="['/brides', 'telugu', city.slug]" class="hover:text-brand-600 hover:underline">{{ city.label }}</a>
                @if (!last) { <span class="mx-1 text-slate-300">|</span> }
              }
            </p>
          </div>

          <!-- Grooms Category -->
          <div class="bg-white p-6 shadow-sm sm:p-8">
            <h2 class="font-serif text-2xl font-bold text-slate-900">Grooms Category - Telugu Matrimony</h2>

            <h3 class="mt-5 text-sm font-bold uppercase tracking-wider text-brand-700">By Caste</h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              @for (c of categoryCastes; track c.slug; let last = $last) {
                <a [routerLink]="['/grooms', c.slug]" class="hover:text-brand-600 hover:underline">{{ c.label }}</a>
                @if (!last) { <span class="mx-1 text-slate-300">|</span> }
              }
            </p>

            <h3 class="mt-5 text-sm font-bold uppercase tracking-wider text-brand-700">By Profession</h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              @for (prof of categoryProfessions; track prof; let last = $last) {
                <a
                  routerLink="/search"
                  [queryParams]="professionQueryParams('M', prof)"
                  class="hover:text-brand-600 hover:underline"
                >{{ prof }}</a>
                @if (!last) { <span class="mx-1 text-slate-300">|</span> }
              }
            </p>

            <h3 class="mt-5 text-sm font-bold uppercase tracking-wider text-brand-700">By City</h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              @for (city of categoryCities; track city.slug; let last = $last) {
                <a [routerLink]="['/grooms', 'telugu', city.slug]" class="hover:text-brand-600 hover:underline">{{ city.label }}</a>
                @if (!last) { <span class="mx-1 text-slate-300">|</span> }
              }
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Success Stories & Quick Browse Section (Legacy timeline + 4-col quick directory) -->
    <section class="bg-white py-14">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 class="text-center font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
          Success Stories
        </h2>
        <div class="my-5 flex items-center justify-center gap-2">
          <span class="h-0.5 w-8 bg-slate-200"></span>
          <span class="flex items-center">
            <svg class="h-4 w-4 text-brand-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            <svg class="-ml-2 h-4 w-4 text-slate-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </span>
          <span class="h-0.5 w-8 bg-slate-200"></span>
        </div>

        <div class="mt-10 grid gap-10 lg:grid-cols-12">
          <!-- Left 8 columns: Illustrated Success Story Timeline -->
          <div class="lg:col-span-8">
            <div class="relative border-l border-slate-200 pl-7">
              <span class="absolute -left-2 -top-2 flex h-4 w-4 items-center justify-center bg-white text-brand-500">
                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </span>

              <ul class="space-y-8 py-2">
                @for (story of legacyStories; track story.title) {
                  <li class="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <img
                      [src]="story.image"
                      [alt]="story.title"
                      class="h-28 w-36 shrink-0 border border-slate-200 object-cover shadow-xs"
                    />
                    <div class="min-w-0 flex-1">
                      <h3 class="text-base font-bold text-slate-900">{{ story.title }}</h3>
                      <p class="mt-1.5 text-sm leading-relaxed text-slate-600">{{ story.body }}</p>
                      <a
                        routerLink="/about"
                        class="mt-3 inline-block bg-brand-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-slate-700"
                      >
                        Read More
                      </a>
                    </div>
                  </li>
                }
              </ul>

              <span class="absolute -bottom-2 -left-2 flex h-4 w-4 items-center justify-center bg-white text-brand-500">
                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </span>
            </div>
          </div>

          <!-- Right 4 columns: Quick Browse Directory & Recent Marriages -->
          <aside class="space-y-7 lg:col-span-4">
            <h3 class="font-serif text-2xl font-bold text-slate-900">Browse Profiles</h3>

            <div>
              <h4 class="text-base font-semibold text-slate-900">Religion :</h4>
              <p class="mt-2 text-xs leading-relaxed text-slate-600">
                @for (r of lookups()?.religions ?? []; track r.id; let last = $last) {
                  <a routerLink="/search" [queryParams]="{ religionId: r.id }" class="hover:text-brand-600 hover:underline">{{ r.name }}</a>
                  @if (!last) { <span class="mx-1.5 text-slate-300">|</span> }
                } @empty {
                  <a routerLink="/search" class="hover:text-brand-600 hover:underline">Hindu</a>
                  <span class="mx-1.5 text-slate-300">|</span>
                  <a routerLink="/search" class="hover:text-brand-600 hover:underline">Muslim</a>
                  <span class="mx-1.5 text-slate-300">|</span>
                  <a routerLink="/search" class="hover:text-brand-600 hover:underline">Christian</a>
                }
              </p>
            </div>

            <div>
              <h4 class="text-base font-semibold text-slate-900">Popular Castes :</h4>
              <p class="mt-2 text-xs leading-relaxed text-slate-600">
                <a routerLink="/matrimony/brahmin" class="hover:text-brand-600 hover:underline">Brahmin</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/kapu" class="hover:text-brand-600 hover:underline">Kapu</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/kamma" class="hover:text-brand-600 hover:underline">Kamma</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/padmasali" class="hover:text-brand-600 hover:underline">Padmasali</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/reddy" class="hover:text-brand-600 hover:underline">Reddy</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/search" class="font-semibold text-brand-600 hover:underline">View All</a>
              </p>
            </div>

            <div>
              <h4 class="text-base font-semibold text-slate-900">Popular Cities :</h4>
              <p class="mt-2 text-xs leading-relaxed text-slate-600">
                <a routerLink="/matrimony/telugu/hyderabad" class="hover:text-brand-600 hover:underline">Hyderabad</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/telugu/vijayawada" class="hover:text-brand-600 hover:underline">Vijayawada</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/telugu/visakhapatnam" class="hover:text-brand-600 hover:underline">Visakhapatnam</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/telugu/guntur" class="hover:text-brand-600 hover:underline">Guntur</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/telugu/tirupati" class="hover:text-brand-600 hover:underline">Tirupati</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/matrimony/telugu/bangalore" class="hover:text-brand-600 hover:underline">Bangalore</a>
                <span class="mx-1.5 text-slate-300">|</span>
                <a routerLink="/search" class="font-semibold text-brand-600 hover:underline">View All</a>
              </p>
            </div>

            @if (stories().length > 0) {
              <div class="border-t border-slate-200 pt-6">
                <h4 class="text-base font-semibold text-slate-900">Recent Marriages :</h4>
                <div class="mt-3 space-y-2.5">
                  @for (st of stories().slice(0, 4); track st.sno) {
                    <div class="border border-brand-100 bg-brand-50/40 px-3.5 py-2.5">
                      <p class="text-xs font-bold text-slate-900">{{ st.groomId }} &amp; {{ st.brideId }}</p>
                      <p class="mt-0.5 text-[11px] text-slate-600">{{ st.district1 }} &middot; {{ st.district2 }}</p>
                      @if (st.marriageDate) {
                        <p class="mt-0.5 text-[11px] font-semibold text-emerald-700">{{ st.marriageDate }}</p>
                      }
                    </div>
                  }
                </div>
              </div>
            }
          </aside>
        </div>
      </div>
    </section>

    <!-- About Us & Terms and Conditions Band (Legacy two-column white cards on warm backdrop) -->
    <section
      class="bg-cover bg-top py-14"
      style="background-image: url('/images/bg.jpg');"
    >
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="grid gap-6 md:grid-cols-2">
          <div class="bg-white p-7 text-center shadow-sm sm:p-8">
            <h3 class="font-serif text-2xl font-bold text-slate-900">About Us</h3>
            <p class="mt-4 text-sm leading-relaxed text-slate-600">
              We understand that searching for a life partner is one of the most important journeys of life.
              Our aim is to assist Telugu families across Andhra Pradesh, Telangana, and worldwide with trusted,
              verified profiles and simple, affordable plans starting at 25 profiles for Rs. 500 only.
            </p>
            <p class="mt-3 text-sm leading-relaxed text-slate-600">
              Built with privacy first, you stay in full control of your contact visibility settings and photo protection.
            </p>
            <p class="mt-4">
              <a routerLink="/about" class="text-sm font-semibold text-brand-600 hover:underline">...more</a>
            </p>
          </div>

          <div class="bg-white p-7 text-center shadow-sm sm:p-8">
            <h3 class="font-serif text-2xl font-bold text-slate-900">Terms &amp; Conditions</h3>
            <p class="mt-4 text-sm leading-relaxed text-slate-600">
              Welcome to jeelakarrabellam.com. In order to use jeelakarrabellam.com, you must register as a member
              of the site and agree to be bound by these Terms of Use. If you wish to become a member, communicate
              with other members, and make use of our matrimonial services, please review our Terms of Use and
              follow the registration process.
            </p>
            <p class="mt-4">
              <a routerLink="/terms-and-conditions" class="text-sm font-semibold text-brand-600 hover:underline">...more</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .no-scrollbar {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .no-scrollbar::-webkit-scrollbar {
      display: none;
    }
  `]
})
export class HomeComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly lookupService = inject(LookupService);
  private readonly profileSearch = inject(ProfileSearchService);
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly preloaded = this.route.snapshot.data['quickSearchLookups'] as QuickSearchLookupsData | undefined;
  private allCastes: CasteLookup[] = this.preloaded?.castes ?? [];

  readonly lookups = signal<AllLookups | null>(this.preloaded?.lookups ?? null);
  readonly castes = signal<CasteLookup[]>(this.allCastes);
  readonly loadingCastes = signal(false);
  readonly featured = signal<FeaturedProfilesResponse | null>(null);
  readonly stories = signal<SuccessStory[]>([]);
  readonly failedPhotoIds = signal<Set<string>>(new Set());

  readonly categoryCastes: CategoryLink[] = [
    { label: 'Adi Andhra', slug: 'adi-andhra' },
    { label: 'Agnikula Kshatriya', slug: 'agnikula-kshtriya' },
    { label: 'Arekatica', slug: 'arekatica' },
    { label: 'Arya Vysya', slug: 'arya-vysya' },
    { label: 'Ayyaraka', slug: 'ayyaraka' },
    { label: 'Balija', slug: 'balija' },
    { label: 'Besta', slug: 'besta' },
    { label: 'Bhatraju', slug: 'bhatraju' },
    { label: 'Brahmin', slug: 'brahmin' },
    { label: 'Chippolu Mera', slug: 'chippolu-mera' },
    { label: 'Darji', slug: 'darji' },
    { label: 'Devanga', slug: 'devanga' },
    { label: 'Gandla', slug: 'gandla' },
    { label: 'Gavara', slug: 'gavara' },
    { label: 'Goud', slug: 'goud' },
    { label: 'Inter Caste', slug: 'inter-caste' },
    { label: 'Jaalari', slug: 'jaalari' },
    { label: 'Jandra', slug: 'jandra' },
    { label: 'Kanchara', slug: 'kanchara' },
    { label: 'Kalinga', slug: 'kalinga' },
    { label: 'Kamma', slug: 'kamma' },
    { label: 'Kapu', slug: 'kapu' },
    { label: 'Kshatriya', slug: 'kshatriya' },
    { label: 'Kummari', slug: 'kummari' },
    { label: 'Kuruba', slug: 'kuruba' },
    { label: 'Lingayath', slug: 'lingayath' },
    { label: 'Madiga', slug: 'madiga' },
    { label: 'Mahendra', slug: 'mahendra' },
    { label: 'Mala', slug: 'mala' },
    { label: 'Mera', slug: 'mera' },
    { label: 'Meru Darji', slug: 'meru-darji' },
    { label: 'Munnuru Kapu', slug: 'munnuru-kapu' },
    { label: 'Nagavamsam', slug: 'nagavamsam' },
    { label: 'Nadar', slug: 'nadar' },
    { label: 'Nagaralu', slug: 'nagaralu' },
    { label: 'Naibrahmin', slug: 'naibrahmin' },
    { label: 'Naika', slug: 'naika' },
    { label: 'Neeli', slug: 'neeli' },
    { label: 'Padmasali', slug: 'padmasali' },
    { label: 'Partraj', slug: 'partraj' },
    { label: 'Perika', slug: 'perika' },
    { label: 'Poosala', slug: 'poosala' },
    { label: 'Rajaka', slug: 'rajaka' },
    { label: 'Reddy', slug: 'reddy' },
    { label: 'Relly', slug: 'relly' },
    { label: 'SC', slug: 'sc' },
    { label: 'ST', slug: 'st' },
    { label: 'Settibalija', slug: 'settibalija' },
    { label: 'Sugali Naika', slug: 'sugali-naika' },
    { label: 'Telaga', slug: 'telaga' },
    { label: 'Togata', slug: 'togata' },
    { label: 'Turupu Kapu', slug: 'turupu-kapu' },
    { label: 'Uppara', slug: 'uppara' },
    { label: 'Vaddera', slug: 'vaddera' },
    { label: 'Valmiki', slug: 'valmiki' },
    { label: 'Vanjara', slug: 'vanjara' },
    { label: 'Velama', slug: 'velama' },
    { label: 'Viswabrahmin', slug: 'viswabrahmin' },
    { label: 'Vokkaliga', slug: 'vokkaliga' },
    { label: 'Yadav', slug: 'yadav' },
    { label: 'Yellapu', slug: 'yellapu' },
    { label: 'Caste no bar', slug: 'caste-no-bar' }
  ];

  readonly categoryProfessions: string[] = [
    'CA',
    'Banking',
    'Civil-Services',
    'Professor',
    'Lecturer',
    'Software',
    'Engineer',
    'Lawyer',
    'Doctor',
    'Government'
  ];

  readonly categoryCities: CategoryLink[] = [
    { label: 'Adilabad', slug: 'adilabad' },
    { label: 'Adoni', slug: 'adoni' },
    { label: 'Anantapur', slug: 'anantapur' },
    { label: 'Bhimavaram', slug: 'bhimavaram' },
    { label: 'Chilakaluripet', slug: 'chilakaluripet' },
    { label: 'Chirala', slug: 'chirala' },
    { label: 'Chittoor', slug: 'chittoor' },
    { label: 'Cuddapah', slug: 'cuddapah' },
    { label: 'Dharmavaram', slug: 'dharmavaram' },
    { label: 'East Godavari', slug: 'eastgodavari' },
    { label: 'Eluru', slug: 'eluru' },
    { label: 'Gudivada', slug: 'gudivada' },
    { label: 'Guntakal', slug: 'guntakal' },
    { label: 'Guntur', slug: 'guntur' },
    { label: 'Hindupur', slug: 'hindupur' },
    { label: 'Kakinada', slug: 'kakinada' },
    { label: 'Karimnagar', slug: 'karimnagar' },
    { label: 'Kavali', slug: 'kavali' },
    { label: 'Khammam', slug: 'khammam' },
    { label: 'Krishna', slug: 'krishna' },
    { label: 'Kurnool', slug: 'kurnool' },
    { label: 'Machilipatnam', slug: 'machilipatnam' },
    { label: 'Madanapalle', slug: 'madanapalle' },
    { label: 'Mahaboobnagar', slug: 'mahaboobnagar' },
    { label: 'Medak', slug: 'medak' },
    { label: 'Nalgonda', slug: 'nalgonda' },
    { label: 'Nandyal', slug: 'nandyal' },
    { label: 'Narasaraopet', slug: 'narasaraopet' },
    { label: 'Nellore', slug: 'nellore' },
    { label: 'Nizamabad', slug: 'nizamabad' },
    { label: 'Ongole', slug: 'ongole' },
    { label: 'Prakasam', slug: 'prakasam' },
    { label: 'Proddatur', slug: 'proddatur' },
    { label: 'Rajahmundry', slug: 'rajahmundry' },
    { label: 'Rangareddy', slug: 'rangareddy' },
    { label: 'Srikakulam', slug: 'srikakulam' },
    { label: 'Tadepalligudem', slug: 'tadepalligudem' },
    { label: 'Tadpatri', slug: 'tadpatri' },
    { label: 'Tenali', slug: 'tenali' },
    { label: 'Tirupati', slug: 'tirupati' },
    { label: 'Vijayawada', slug: 'vijayawada' },
    { label: 'Visakhapatnam', slug: 'visakhapatnam' },
    { label: 'Vizianagaram', slug: 'vizianagaram' },
    { label: 'Warangal', slug: 'warangal' },
    { label: 'West Godavari', slug: 'westgodavari' },
    { label: 'Hyderabad', slug: 'hyderabad' },
    { label: 'Bangalore', slug: 'bangalore' },
    { label: 'Chennai', slug: 'chennai' },
    { label: 'Mumbai', slug: 'mumbai' },
    { label: 'Delhi', slug: 'delhi' },
    { label: 'Kolkata', slug: 'kolkata' }
  ];

  readonly legacyStories: LegacySuccessStory[] = [
    {
      image: '/images/successStories/1.jpg',
      title: 'Thank You',
      body: 'I am so glad to get my life partner, this is done by jeelakarrabellam.com. Thank you so much jeelakarrabellam to get my perfect soulmate. Thanks a lot.'
    },
    {
      image: '/images/successStories/2.jpg',
      title: 'I am grateful for your support.',
      body: 'Thank you jeelakarrabellam.com for helping me to find my better half.'
    },
    {
      image: '/images/successStories/3.jpg',
      title: 'I appreciate you.',
      body: 'I found my partner on jeelakarrabellam.com. I found this site is most suitable for match finding. I advise seekers to become paid members to get the best result.'
    },
    {
      image: '/images/successStories/4.jpg',
      title: 'Thank you for your assistance.',
      body: 'Our sincere thanks to you for helping us in finding our soulmate. We are happy to have found each other on jeelakarrabellam.com and are thankful to the Jeelakarrabellam matrimony portal.'
    },
    {
      image: '/images/successStories/5.jpg',
      title: 'You are the best.',
      body: 'We both want to thank jeelakarrabellam.com for providing this service. We feel really happy to write about your help in finding a nice and best suited match for me. Wish you continued success in the future.'
    }
  ];

  readonly searchForm = this.fb.nonNullable.group({
    gender: [''],
    religionId: [''],
    casteId: ['']
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (!this.lookups()) {
      this.lookupService.getAllLookups().subscribe({
        next: data => this.lookups.set(data)
      });
    }

    if (this.allCastes.length === 0) {
      this.lookupService.getCastes().subscribe({
        next: list => {
          this.allCastes = list;
          this.applyReligionFilter(this.searchForm.controls.religionId.value);
        }
      });
    }

    this.profileSearch.getFeatured().subscribe({
      next: fp => this.featured.set(fp)
    });

    this.http.get<SuccessStory[]>(`${environment.apiUrl}/success-stories`).subscribe({
      next: list => this.stories.set(list)
    });
  }

  onReligionChange(): void {
    const religionRaw = this.searchForm.controls.religionId.value;
    this.searchForm.controls.casteId.setValue('');
    this.applyReligionFilter(religionRaw);
  }

  featuredPhotoUrl(profile: ProfileSummary): string | null {
    return this.profileSearch.resolveMediaUrl(profile.thumbnailUrl);
  }

  markPhotoFailed(id: string): void {
    const next = new Set(this.failedPhotoIds());
    next.add(id);
    this.failedPhotoIds.set(next);
  }

  formatAgeIncome(profile: ProfileSummary): string {
    const parts: string[] = [];
    if (profile.ageYears) {
      parts.push(`${profile.ageYears}y`);
    }
    if (profile.income > 0) {
      const k = profile.income / 1000;
      const formatted = Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
      parts.push(formatted);
    }
    return parts.join(', ') || profile.id;
  }

  scrollCarousel(el: HTMLElement, direction: -1 | 1): void {
    const step = Math.max(el.clientWidth * 0.75, 360);
    if (direction === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
      return;
    }
    if (direction === -1 && el.scrollLeft <= 8) {
      el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
      return;
    }
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  professionQueryParams(gender: 'F' | 'M', professionLabel: string): Record<string, string | number> {
    const normalized = professionLabel.toLowerCase().replace(/-/g, ' ');
    const matched = this.lookups()?.occupations.find(o =>
      o.name.toLowerCase().includes(normalized) || normalized.includes(o.name.toLowerCase())
    );
    const params: Record<string, string | number> = { gender };
    if (matched) {
      params['occupationId'] = matched.id;
    }
    return params;
  }

  private applyReligionFilter(religionRaw: string): void {
    if (!religionRaw) {
      this.castes.set(this.allCastes);
      return;
    }

    const religionId = Number(religionRaw);
    if (this.allCastes.length > 0) {
      this.castes.set(this.allCastes.filter(c => c.religionId === religionId));
      return;
    }

    this.loadingCastes.set(true);
    this.lookupService.getCastes(religionId).subscribe({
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
