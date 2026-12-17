import { Component } from '@angular/core';

@Component({
  selector: 'app-contact',
  standalone: true,
  template: `
    <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 class="font-serif text-3xl font-bold text-brand-700 sm:text-4xl">Contact Us</h1>
      <p class="mt-2 text-sm text-slate-600">
        If you have any questions, concerns, or need assistance, reach out to our customer support team.
      </p>

      <div class="mt-8 grid gap-6 md:grid-cols-2">
        <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">Support Channels</h2>
          <dl class="mt-4 space-y-3 text-sm">
            <div>
              <dt class="text-xs text-slate-500">Email</dt>
              <dd class="font-semibold text-slate-900">
                <a href="mailto:support@jeelakarrabellam.com" class="text-brand-600 hover:underline">support&#64;jeelakarrabellam.com</a>
              </dd>
            </div>
            <div>
              <dt class="text-xs text-slate-500">Customer Care Mobile</dt>
              <dd class="font-semibold text-slate-900">+91 98497 44707</dd>
            </div>
            <div>
              <dt class="text-xs text-slate-500">Payments &amp; Activation</dt>
              <dd class="font-semibold text-slate-900">+91 73067 26626</dd>
            </div>
            <div>
              <dt class="text-xs text-slate-500">Facebook</dt>
              <dd>
                <a href="https://facebook.com/jeelakarrabellam" target="_blank" rel="noopener" class="font-semibold text-brand-600 hover:underline">
                  facebook.com/jeelakarrabellam
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">Business Hours (IST)</h2>
          <ul class="mt-4 space-y-2.5 text-sm text-slate-700">
            <li><strong>Monday – Friday:</strong> 9:00 AM – 6:00 PM</li>
            <li><strong>Saturday:</strong> 10:00 AM – 3:00 PM</li>
            <li><strong>Sunday:</strong> Closed</li>
          </ul>
          <p class="mt-5 text-xs text-slate-500">
            Please include your <strong>JB Profile ID</strong> when calling or emailing for faster assistance.
          </p>
        </div>
      </div>
    </div>
  `
})
export class ContactComponent {}
