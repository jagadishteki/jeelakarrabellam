import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoginProfileChoice } from '../../../core/models/auth.models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="mx-auto flex min-h-[75vh] max-w-lg items-center px-4 py-12">
      <div class="w-full rounded-2xl border border-brand-100 bg-white p-8 shadow-xl">
        <div class="text-center">
          <h1 class="font-serif text-3xl font-bold text-brand-700">Member Login</h1>
          <p class="mt-1 text-sm text-slate-500">Sign in using your JB Profile ID, Mobile Number, or Email</p>
        </div>

        @if (errorMessage()) {
          <div class="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {{ errorMessage() }}
          </div>
        }

        @if (profileChoices().length > 0) {
          <div class="mt-6 space-y-3">
            <div class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Multiple active profiles match your login details. Select the profile you want to open:
            </div>

            @for (choice of profileChoices(); track choice.id) {
              <div class="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-brand-300 hover:bg-brand-50/40">
                <div>
                  <p class="font-semibold text-slate-900">
                    {{ choice.surName }} {{ choice.name }}
                    <span class="ml-1.5 rounded bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-700">{{ choice.id }}</span>
                  </p>
                  <p class="mt-0.5 text-xs text-slate-500">
                    {{ choice.casteName || 'Caste not set' }}
                    @if (choice.createdDate) {
                      <span> &middot; Created {{ choice.createdDate | date:'mediumDate' }}</span>
                    }
                  </p>
                </div>
                <button type="button" [disabled]="loading()" (click)="selectProfile(choice.id)"
                        class="rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700 disabled:opacity-60">
                  Login
                </button>
              </div>
            }

            <button type="button" (click)="resetChoices()"
                    class="w-full rounded-lg border border-slate-300 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
              Use a different account
            </button>
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-6 space-y-5">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                JB ID / Mobile / Email
              </label>
              <input type="text" formControlName="identifier" autocomplete="username"
                     placeholder="e.g. jb100576 or mobile or email"
                     class="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
            </div>

            <div>
              <div class="flex items-center justify-between">
                <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <a routerLink="/forgot-password" class="text-xs font-semibold text-brand-600 hover:underline">
                  Forgot password?
                </a>
              </div>
              <div class="relative mt-1.5">
                <input [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="current-password"
                       placeholder="Enter your password"
                       class="w-full rounded-xl border border-slate-300 px-4 py-2.5 pr-16 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
                <button type="button" (click)="showPassword.set(!showPassword())"
                        class="absolute inset-y-0 right-3 text-xs font-semibold text-slate-500 hover:text-slate-800">
                  {{ showPassword() ? 'Hide' : 'Show' }}
                </button>
              </div>
            </div>

            <button type="submit" [disabled]="form.invalid || loading()"
                    class="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60">
              {{ loading() ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <p class="mt-6 text-center text-sm text-slate-600">
            New to Jeelakarrabellam?
            <a routerLink="/register" class="font-semibold text-brand-600 hover:underline">Register Free</a>
          </p>
        }
      </div>
    </div>
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly profileChoices = signal<LoginProfileChoice[]>([]);

  readonly form = this.fb.nonNullable.group({
    identifier: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  onSubmit(): void {
    if (this.form.invalid) {
      return;
    }
    this.submitLogin();
  }

  selectProfile(profileId: string): void {
    this.submitLogin(profileId);
  }

  resetChoices(): void {
    this.profileChoices.set([]);
    this.errorMessage.set(null);
  }

  private submitLogin(profileId?: string): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const { identifier, password } = this.form.getRawValue();
    this.auth.login({ identifier, password, profileId }).subscribe({
      next: res => {
        this.loading.set(false);
        if (res.requiresProfileSelection && res.profileChoices) {
          this.profileChoices.set(res.profileChoices);
          return;
        }
        this.router.navigateByUrl('/dashboard');
      },
      error: err => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.detail || 'Invalid credentials or profile is inactive.');
      }
    });
  }
}
