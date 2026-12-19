import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PlansComponent } from '../plans/plans.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, PlansComponent],
  template: `
    <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      @if (auth.member(); as m) {
        <div class="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm sm:p-8">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span class="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                {{ m.id }}
              </span>
              <h1 class="mt-2 font-serif text-3xl font-bold text-slate-900">
                Welcome, {{ m.surName }} {{ m.name }}
              </h1>
              <p class="mt-1 text-sm text-slate-500">
                Verification:
                <span class="font-semibold" [class.text-emerald-700]="m.isVerified" [class.text-amber-600]="!m.isVerified">
                  {{ m.isVerified ? 'Verified' : 'Pending Verification' }}
                </span>
                @if (m.lastLoginDate) {
                  <span> &middot; Last Login: {{ m.lastLoginDate | date:'medium' }}</span>
                }
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              <a routerLink="/dashboard"
                 class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                Subscription
              </a>
              <a routerLink="/search"
                 class="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
                Search
              </a>
              <a routerLink="/matches"
                 class="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
                Matches
              </a>
              <a routerLink="/my-profile"
                 class="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
                My Profile
              </a>
              <button type="button" (click)="auth.logout()"
                      class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Logout
              </button>
            </div>
          </div>

          @if (m.needsProfileCompletion) {
            <div class="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Your profile is missing gender or caste details. Complete your profile once Edit Profile is added in the next milestone.
            </div>
          }

          <div class="mt-8 border-t border-slate-100 pt-6">
            <app-plans [embedded]="true" />
          </div>
        </div>
      }
    </div>
  `
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
}
