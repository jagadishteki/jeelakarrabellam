import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-40 border-b border-brand-100 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a routerLink="/" class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 font-serif text-lg font-bold text-white shadow-sm">
            JB
          </div>
          <div>
            <span class="block font-serif text-xl font-bold tracking-tight text-brand-700">
              Jeelakarrabellam
            </span>
            <span class="block text-[11px] font-medium uppercase tracking-widest text-gold-600">
              Telugu Matrimony
            </span>
          </div>
        </a>

        <nav class="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <a routerLink="/" routerLinkActive="text-brand-600 font-semibold" [routerLinkActiveOptions]="{ exact: true }"
             class="transition hover:text-brand-600">Home</a>
          <a routerLink="/search" routerLinkActive="text-brand-600 font-semibold"
             class="transition hover:text-brand-600">Search</a>
          <a routerLink="/plans" routerLinkActive="text-brand-600 font-semibold"
             class="transition hover:text-brand-600">Plans</a>
          <a routerLink="/about" routerLinkActive="text-brand-600 font-semibold"
             class="transition hover:text-brand-600">About Us</a>
        </nav>

        <div class="flex items-center gap-3">
          @if (auth.member(); as m) {
            <a routerLink="/matches"
               class="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
              Matches
            </a>
            <a routerLink="/my-profile"
               class="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
              My Profile
            </a>
            <a routerLink="/dashboard"
               class="rounded-lg bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-100">
              {{ m.name }} ({{ m.id }})
            </a>
            <button type="button" (click)="auth.logout()"
                    class="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              Logout
            </button>
          } @else {
            <a routerLink="/login"
               class="rounded-lg px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50">
              Login
            </a>
            <a routerLink="/register"
               class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700">
              Register Free
            </a>
          }
        </div>
      </div>
    </header>
  `
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
}
