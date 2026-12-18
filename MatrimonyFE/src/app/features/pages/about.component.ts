import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 class="font-serif text-3xl font-bold text-brand-700 sm:text-4xl">About Jeelakarrabellam</h1>
      <p class="mt-4 text-base leading-relaxed text-slate-700">
        Searching for a life partner is one of the most important journeys in life. Jeelakarrabellam.com
        is a Telugu matrimonial portal built to offer trusted, affordable matchmaking services without
        expensive membership barriers—keeping plans simple at Rs. 500 for 25 profiles.
      </p>

      <div class="mt-8 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <h2 class="font-serif text-2xl font-bold text-slate-900">Why Choose Jeelakarrabellam?</h2>
        <p class="mt-3 text-sm leading-relaxed text-slate-600">
          We put privacy first. You have full control over your contact visibility settings and photo
          protection—allowing contact details to be open to verified subscribers or restricted only to
          members whose Express Interest you accept.
        </p>
      </div>

      <div class="mt-10">
        <h2 class="font-serif text-2xl font-bold text-slate-900">Happy Clients</h2>
        <div class="mt-5 grid gap-5 md:grid-cols-2">
          @for (quote of testimonials; track quote) {
            <blockquote class="rounded-2xl border border-slate-200 bg-white p-6 text-sm italic leading-relaxed text-slate-700 shadow-sm">
              "{{ quote }}"
            </blockquote>
          }
        </div>
      </div>

      <div class="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-700 p-6 text-white">
        <div>
          <h3 class="font-serif text-xl font-bold">Ready to Begin Your Search?</h3>
          <p class="mt-1 text-sm text-brand-100">
            {{ auth.isAuthenticated() ? 'Explore verified Telugu profiles tailored to your preferences.' : 'Register for free and explore verified Telugu profiles.' }}
          </p>
        </div>
        @if (!auth.isAuthenticated()) {
          <a routerLink="/register" class="rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-gold-400">
            Register Free
          </a>
        } @else {
          <a routerLink="/search" class="rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-gold-400">
            Browse Profiles
          </a>
        }
      </div>
    </div>
  `
})
export class AboutComponent {
  readonly auth = inject(AuthService);
  readonly testimonials = [
    'I am so glad to get my life partner through jeelakarrabellam.com. Thank you so much for helping me find my perfect soulmate.',
    'I found my partner on jeelakarrabellam.com and found the platform most suitable for Telugu match finding.',
    'Our sincere thanks for helping us find each other on the Jeelakarrabellam matrimony portal.',
    'We both thank jeelakarrabellam.com for providing such a helpful, straightforward service for families.'
  ];
}
