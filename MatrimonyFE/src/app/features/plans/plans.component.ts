import { Component, Input, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SubscriptionService } from '../../core/services/subscription.service';
import { AuthService } from '../../core/services/auth.service';
import { SubscriptionStatus } from '../../core/models/subscription.models';

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div [class]="embedded ? '' : 'mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8'">
      @if (!embedded) {
        <div class="text-center">
          <h1 class="font-serif text-3xl font-bold text-brand-700 sm:text-4xl">Subscription Plans</h1>
          <p class="mt-2 text-sm text-slate-600">Simple, transparent access to verified contact details.</p>
        </div>
      }

      @if (auth.isAuthenticated()) {
        @if (loading()) {
          <div [class]="embedded ? 'rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500' : 'mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm'">
            Loading subscription details...
          </div>
        } @else {
          @if (sub(); as s) {
            <div [class]="embedded ? 'rounded-2xl border border-brand-200 bg-white p-6 shadow-sm' : 'mt-8 rounded-2xl border border-brand-200 bg-white p-6 shadow-sm'">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h2 class="font-serif text-xl font-bold text-slate-900">Your Current Subscription ({{ s.profileId }})</h2>
                <span class="rounded-full px-3 py-1 text-xs font-bold"
                      [class.bg-emerald-100]="s.isActive" [class.text-emerald-800]="s.isActive"
                      [class.bg-amber-100]="!s.isActive" [class.text-amber-800]="!s.isActive">
                  {{ s.isActive ? 'Active' : (s.isExpired ? 'Expired / Quota Used' : 'Not Subscribed') }}
                </span>
              </div>

              <div class="mt-4 grid grid-cols-2 gap-4 text-center sm:grid-cols-5">
                <div class="stat"><span class="stat-label">Activation</span><span class="stat-val">{{ s.activationDate || '-' }}</span></div>
                <div class="stat"><span class="stat-label">Expiry</span><span class="stat-val">{{ s.expiryDate || '-' }}</span></div>
                <div class="stat"><span class="stat-label">Plan Quota</span><span class="stat-val">{{ s.planQuota }}</span></div>
                <div class="stat"><span class="stat-label">Viewed</span><span class="stat-val">{{ s.viewedCount }}</span></div>
                <div class="stat"><span class="stat-label">Remaining</span><span class="stat-val text-brand-700">{{ s.remainingQuota }}</span></div>
              </div>
            </div>
          }
        }
      }

      <!-- Plan Card & Payment Instructions -->
      <div class="mt-6 grid gap-6 md:grid-cols-2">
        <div class="rounded-2xl border-2 border-brand-600 bg-white p-8 shadow-lg">
          <span class="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">Most Popular</span>
          <h2 class="mt-4 font-serif text-2xl font-bold text-slate-900">25 Profiles Plan</h2>
          <p class="mt-2 text-4xl font-extrabold text-brand-700">
            Rs. 500 <span class="text-sm font-medium text-slate-500">/ 1 Year</span>
          </p>
          <ul class="mt-6 space-y-2.5 text-sm text-slate-700">
            <li>&#10003; Unlock phone &amp; email for 25 profiles</li>
            <li>&#10003; 1-year validity from activation date</li>
            <li>&#10003; Re-view unlocked contacts anytime without extra credit</li>
            <li>&#10003; Shortlist &amp; Side-by-side comparison included</li>
          </ul>
          @if (!auth.isAuthenticated()) {
            <div class="mt-6 flex gap-3">
              <a routerLink="/register" class="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700">Register Free</a>
              <a routerLink="/login" class="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">Login</a>
            </div>
          }
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 class="font-serif text-xl font-bold text-slate-900">Payment &amp; Activation</h2>
          <p class="mt-2 text-sm leading-relaxed text-slate-600">
            Pay via <strong>Paytm / Google Pay / PhonePe</strong> to <strong class="text-brand-700">73067 26626</strong>
            mentioning your <strong>JB Profile ID</strong> in the description/message.
          </p>
          <div class="mt-4 rounded-xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            After payment, send the payment screenshot with your JB ID to
            <strong>support&#64;jeelakarrabellam.com</strong> or call
            <strong>98497 44707</strong> (10:30 AM – 7:30 PM) for activation.
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stat { @apply rounded-xl bg-slate-50 p-3; }
    .stat-label { @apply block text-[11px] font-semibold uppercase tracking-wider text-slate-500; }
    .stat-val { @apply mt-1 block text-base font-bold text-slate-900; }
  `]
})
export class PlansComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly subService = inject(SubscriptionService);
  private readonly platformId = inject(PLATFORM_ID);

  @Input() embedded = false;

  readonly sub = signal<SubscriptionStatus | null>(null);
  readonly loading = signal(false);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId) || !this.auth.isAuthenticated()) {
      return;
    }
    this.loading.set(true);
    this.subService.getMySubscription().subscribe({
      next: s => {
        this.sub.set(s);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
