import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DevResetHint } from '../../../core/models/auth.models';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="mx-auto flex min-h-[75vh] max-w-lg items-center px-4 py-12">
      <div class="w-full rounded-2xl border border-brand-100 bg-white p-8 shadow-xl">
        <h1 class="font-serif text-3xl font-bold text-brand-700">Reset Password</h1>
        <p class="mt-1 text-sm text-slate-500">
          Request a reset token using your JB ID, Mobile Number, or Email.
        </p>

        @if (statusMessage()) {
          <div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {{ statusMessage() }}
          </div>
        }

        @if (errorMessage()) {
          <div class="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {{ errorMessage() }}
          </div>
        }

        @if (step() === 'request') {
          <form [formGroup]="requestForm" (ngSubmit)="onRequestReset()" class="mt-6 space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                JB ID / Mobile / Email
              </label>
              <input type="text" formControlName="identifier" placeholder="Enter JB ID, phone, or email"
                     class="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
            </div>
            <button type="submit" [disabled]="requestForm.invalid || loading()"
                    class="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-700 disabled:opacity-60">
              {{ loading() ? 'Generating token...' : 'Send Reset Instructions' }}
            </button>
          </form>
        } @else {
          @if (devHints().length > 0) {
            <div class="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <p class="font-bold">Development Reset Hints (hidden in production):</p>
              <div class="mt-2 space-y-2">
                @for (hint of devHints(); track hint.profileId) {
                  <div class="flex items-center justify-between gap-2 rounded bg-white/80 p-2">
                    <div>
                      <span class="font-bold">{{ hint.profileId }}</span> ({{ hint.name }})
                    </div>
                    <button type="button" (click)="applyHint(hint)"
                            class="rounded bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700">
                      Use Token
                    </button>
                  </div>
                }
              </div>
            </div>
          }

          <form [formGroup]="resetForm" (ngSubmit)="onConfirmReset()" class="mt-6 space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Profile ID
              </label>
              <input type="text" formControlName="profileId" placeholder="e.g. jb100576"
                     class="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Reset Token
              </label>
              <input type="text" formControlName="token" placeholder="Paste reset token"
                     class="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                New Password (min 6 chars)
              </label>
              <input type="password" formControlName="newPassword" placeholder="Enter new password"
                     class="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
            </div>
            <button type="submit" [disabled]="resetForm.invalid || loading()"
                    class="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-700 disabled:opacity-60">
              {{ loading() ? 'Updating...' : 'Update Password' }}
            </button>
          </form>
        }

        <div class="mt-6 flex items-center justify-between text-xs font-semibold text-slate-500">
          <a routerLink="/login" class="text-brand-600 hover:underline">Back to Login</a>
          @if (step() === 'confirm') {
            <button type="button" (click)="step.set('request')" class="hover:text-slate-800">
              Request another token
            </button>
          }
        </div>
      </div>
    </div>
  `
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly step = signal<'request' | 'confirm'>('request');
  readonly loading = signal(false);
  readonly statusMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly devHints = signal<DevResetHint[]>([]);

  readonly requestForm = this.fb.nonNullable.group({
    identifier: ['', [Validators.required]]
  });

  readonly resetForm = this.fb.nonNullable.group({
    profileId: ['', [Validators.required]],
    token: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

  onRequestReset(): void {
    if (this.requestForm.invalid) {
      return;
    }
    this.loading.set(true);
    this.errorMessage.set(null);
    this.statusMessage.set(null);

    this.auth.requestPasswordReset(this.requestForm.controls.identifier.value).subscribe({
      next: res => {
        this.loading.set(false);
        this.statusMessage.set(res.message);
        this.devHints.set(res.devHints ?? []);
        if (res.devHints?.length === 1) {
          this.applyHint(res.devHints[0]);
        }
        this.step.set('confirm');
      },
      error: err => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.detail || 'Could not process reset request.');
      }
    });
  }

  applyHint(hint: DevResetHint): void {
    this.resetForm.patchValue({
      profileId: hint.profileId,
      token: hint.resetToken
    });
  }

  onConfirmReset(): void {
    if (this.resetForm.invalid) {
      return;
    }
    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth.resetPassword(this.resetForm.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/login');
      },
      error: err => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.detail || 'Invalid or expired reset token.');
      }
    });
  }
}
