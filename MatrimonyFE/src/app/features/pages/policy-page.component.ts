import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

type PolicyKey = 'privacy' | 'terms' | 'refund' | 'shipping';

interface PolicyContent {
  title: string;
  sections: { heading: string; body: string }[];
}

const POLICIES: Record<PolicyKey, PolicyContent> = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect registration, personal, educational, occupational, family, and contact details solely to provide matrimonial matchmaking services on Jeelakarrabellam.com.'
      },
      {
        heading: 'How We Use & Protect Data',
        body: 'Your information is used to match compatible profiles, communicate service updates, and verify accounts. We do not sell or rent your personal details to third parties. Passwords are stored using secure cryptographic hashing.'
      },
      {
        heading: 'Your Controls & Rights',
        body: 'You can hide your profile, restrict contact visibility, set a photo password, edit details, or deactivate your profile (after 90 days of creation). Contact support@jeelakarrabellam.com for privacy requests.'
      }
    ]
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Eligibility',
        body: 'Registrants must meet the legal marriageable age in India (21 years for grooms, 18 years for brides) and provide truthful, accurate profile information.'
      },
      {
        heading: 'Acceptable Use',
        body: 'Profiles are for genuine matrimonial purposes only. Misuse, harassment, fake details, or unauthorized commercial solicitation will result in immediate blocking of phone numbers, emails, and account deactivation.'
      },
      {
        heading: 'Verification & Liability',
        body: 'While we verify profile submissions, members are advised to independently verify family, employment, and personal particulars before finalizing marriage.'
      }
    ]
  },
  refund: {
    title: 'Cancellation & Refund Policy',
    sections: [
      {
        heading: 'Refund Eligibility Window',
        body: 'Refund requests must be raised within 7 days of payment only if no premium profile contacts have been unlocked or accessed during that window.'
      },
      {
        heading: 'Non-Refundable Services',
        body: 'Payments made beyond 7 days or for plans where contact quota or premium boosts have already been used are non-refundable.'
      },
      {
        heading: 'Requesting a Refund',
        body: 'Email support@jeelakarrabellam.com or call 98497 44707 with your JB ID and payment details. Approved refunds are processed within 7–10 business days.'
      }
    ]
  },
  shipping: {
    title: 'Shipping & Delivery Policy',
    sections: [
      {
        heading: 'Digital Service Delivery',
        body: 'Jeelakarrabellam.com provides digital matrimonial membership services. No physical shipping is involved.'
      },
      {
        heading: 'Activation Timeline',
        body: 'Once payment verification is completed, your profile view quota is credited directly to your JB account—typically immediately or within 1 business day for manual UPI transfers.'
      }
    ]
  }
};

@Component({
  selector: 'app-policy-page',
  standalone: true,
  template: `
    <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      @if (content(); as p) {
        <h1 class="font-serif text-3xl font-bold text-brand-700 sm:text-4xl">{{ p.title }}</h1>
        <div class="mt-8 space-y-6">
          @for (sec of p.sections; track sec.heading) {
            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 class="text-base font-bold text-slate-900">{{ sec.heading }}</h2>
              <p class="mt-2 text-sm leading-relaxed text-slate-600">{{ sec.body }}</p>
            </section>
          }
        </div>
      }
    </div>
  `
})
export class PolicyPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly content = signal<PolicyContent | null>(null);

  ngOnInit(): void {
    const key = (this.route.snapshot.data['policy'] as PolicyKey) ?? 'privacy';
    this.content.set(POLICIES[key]);
  }
}
