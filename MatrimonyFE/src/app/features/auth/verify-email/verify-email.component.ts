import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MyProfileService } from '../../../core/services/my-profile.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div class="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 class="font-serif text-2xl font-bold text-slate-900">Email Verification</h1>

        @if (status() === 'loading') {
          <p class="mt-4 text-sm text-slate-600">Verifying your email address...</p>
        } @else if (status() === 'success') {
          <div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            {{ message() }}
          </div>
          <div class="mt-6 flex justify-center gap-3">
            <a routerLink="/my-profile"
               class="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700">
              Go to My Profile
            </a>
            <a routerLink="/login"
               class="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
              Member Login
            </a>
          </div>
        } @else {
          <div class="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {{ message() }}
          </div>
          <a routerLink="/my-profile"
             class="mt-6 inline-block rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
            Request a New Verification Link
          </a>
        }
      </div>
    </div>
  `
})
export class VerifyEmailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly myProfileService = inject(MyProfileService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly status = signal<'loading' | 'success' | 'error'>('loading');
  readonly message = signal('');

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const q = this.route.snapshot.queryParamMap;
    const id = q.get('id') ?? '';
    const slot = Number(q.get('no') ?? '1');
    const code = q.get('code') ?? '';

    if (!id || !code || (slot !== 1 && slot !== 2)) {
      this.status.set('error');
      this.message.set('Invalid or incomplete verification link.');
      return;
    }

    this.myProfileService.confirmEmailVerification(id, slot, code).subscribe({
      next: res => {
        this.status.set('success');
        this.message.set(res.message);
      },
      error: err => {
        this.status.set('error');
        this.message.set(err?.error?.detail || 'Verification link is invalid or expired.');
      }
    });
  }
}
