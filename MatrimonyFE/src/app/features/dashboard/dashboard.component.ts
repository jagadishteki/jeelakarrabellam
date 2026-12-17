import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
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
              <a routerLink="/my-profile"
                 class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                Edit Profile &amp; Photos
              </a>
              <a routerLink="/matches"
                 class="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
                Matches &amp; Interests
              </a>
              <a routerLink="/plans"
                 class="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
                Subscription
              </a>
              <a routerLink="/search"
                 class="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
                Find Matches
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

          <div class="mt-8 grid gap-6 md:grid-cols-2">
            <div class="rounded-xl border border-slate-200 p-5">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-slate-500">Account Contact</h2>
              <dl class="mt-3 space-y-2 text-sm">
                <div class="flex justify-between">
                  <dt class="text-slate-500">Primary Mobile</dt>
                  <dd class="font-semibold text-slate-800">{{ m.cell1 || 'Not set' }}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-slate-500">Primary Email</dt>
                  <dd class="font-semibold text-slate-800">{{ m.email1 || 'Not set' }}</dd>
                </div>
              </dl>
            </div>

            <div class="rounded-xl border border-slate-200 p-5">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-slate-500">Change Password</h2>
              <form [formGroup]="pwForm" (ngSubmit)="onChangePassword()" class="mt-3 space-y-3">
                <input type="password" formControlName="currentPassword" placeholder="Current password"
                       class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none" />
                <input type="password" formControlName="newPassword" placeholder="New password (min 6 chars)"
                       class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none" />
                <button type="submit" [disabled]="pwForm.invalid || saving()"
                        class="rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60">
                  {{ saving() ? 'Updating...' : 'Update Password' }}
                </button>
              </form>
              @if (pwSuccess()) {
                <p class="mt-2 text-xs font-semibold text-emerald-700">{{ pwSuccess() }}</p>
              }
              @if (pwError()) {
                <p class="mt-2 text-xs font-semibold text-red-600">{{ pwError() }}</p>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  readonly saving = signal(false);
  readonly pwSuccess = signal<string | null>(null);
  readonly pwError = signal<string | null>(null);

  readonly pwForm = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

  onChangePassword(): void {
    if (this.pwForm.invalid) {
      return;
    }
    this.saving.set(true);
    this.pwSuccess.set(null);
    this.pwError.set(null);

    this.auth.changePassword(this.pwForm.getRawValue()).subscribe({
      next: res => {
        this.saving.set(false);
        this.pwSuccess.set(res.message);
        this.pwForm.reset();
      },
      error: err => {
        this.saving.set(false);
        this.pwError.set(err?.error?.detail || 'Could not update password.');
      }
    });
  }
}
