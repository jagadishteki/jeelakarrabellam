import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LookupService } from '../../core/services/lookup.service';
import { RegistrationService } from '../../core/services/registration.service';
import { AuthService } from '../../core/services/auth.service';
import { AllLookups, CasteLookup, GothramLookup } from '../../core/models/lookup.models';

function matchFields(fieldA: string, fieldB: string) {
  return (group: AbstractControl): ValidationErrors | null => {
    const a = group.get(fieldA)?.value ?? '';
    const b = group.get(fieldB)?.value ?? '';
    return a === b ? null : { mismatch: `${fieldA} and ${fieldB} must match` };
  };
}

@Component({
  selector: 'app-registration-wizard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-8 text-center">
        <h1 class="font-serif text-3xl font-bold text-brand-700 sm:text-4xl">Create Your Matrimony Profile</h1>
        <p class="mt-1 text-sm text-slate-500">Complete 3 quick steps to get your JB Profile ID</p>
      </div>

      <!-- Stepper Header -->
      <div class="mb-8 grid grid-cols-3 gap-3">
        @for (item of [
          { num: 1, title: 'Contact & Account' },
          { num: 2, title: 'Personal & Career' },
          { num: 3, title: 'Family & Residence' }
        ]; track item.num) {
          <div class="rounded-xl border p-3 text-center transition"
               [class.border-brand-600]="step() === item.num"
               [class.bg-brand-50]="step() === item.num"
               [class.border-emerald-300]="step() > item.num"
               [class.bg-emerald-50]="step() > item.num"
               [class.border-slate-200]="step() < item.num"
               [class.bg-white]="step() < item.num">
            <span class="block text-xs font-bold uppercase tracking-wider"
                  [class.text-brand-700]="step() === item.num"
                  [class.text-emerald-700]="step() > item.num"
                  [class.text-slate-400]="step() < item.num">
              Step {{ item.num }}
            </span>
            <span class="mt-0.5 block text-xs font-semibold text-slate-800 sm:text-sm">{{ item.title }}</span>
          </div>
        }
      </div>

      @if (errorMessage()) {
        <div class="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {{ errorMessage() }}
        </div>
      }

      <div class="rounded-2xl border border-brand-100 bg-white p-6 shadow-xl sm:p-8">
        @if (step() === 1) {
          <h2 class="font-serif text-2xl font-bold text-slate-900">Step 1: Contact & Account Details</h2>
          <form [formGroup]="step1Form" (ngSubmit)="submitStep1()" class="mt-6 space-y-5">
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="label">Sur Name *</label>
                <input type="text" formControlName="surName" placeholder="e.g. Teki" class="input" />
              </div>
              <div>
                <label class="label">Name *</label>
                <input type="text" formControlName="name" placeholder="Full given name" class="input" />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="label">Email</label>
                <input type="email" formControlName="email1" placeholder="you@example.com" class="input" />
              </div>
              <div>
                <label class="label">Confirm Email</label>
                <input type="email" formControlName="confirmEmail1" placeholder="Re-enter email" class="input" />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="label">Mobile No. (10 digits) *</label>
                <input type="tel" formControlName="cell1" maxlength="10" placeholder="9876543210" class="input" />
              </div>
              <div>
                <label class="label">Confirm Mobile No. *</label>
                <input type="tel" formControlName="confirmCell1" maxlength="10" placeholder="Re-enter mobile no." class="input" />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="label">Password (min 5 chars) *</label>
                <input type="password" formControlName="password" placeholder="Create password" class="input" />
              </div>
              <div>
                <label class="label">Posted By *</label>
                <select formControlName="postedById" class="input">
                  <option value="">Select</option>
                  @for (p of lookups()?.postedByOptions ?? []; track p.id) {
                    <option [value]="p.id">{{ p.name }}</option>
                  }
                </select>
              </div>
            </div>

            @if (step1Form.hasError('mismatch')) {
              <p class="text-xs font-semibold text-red-600">Mobile or Email confirmation fields do not match.</p>
            }

            <div class="flex items-center justify-between pt-2">
              <a routerLink="/login" class="text-sm font-semibold text-brand-600 hover:underline">Already registered? Login</a>
              <button type="submit" [disabled]="step1Form.invalid || saving()"
                      class="rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-700 disabled:opacity-60">
                {{ saving() ? 'Creating Profile...' : 'Continue to Personal Details' }}
              </button>
            </div>
          </form>
        }

        @if (step() === 2) {
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-serif text-2xl font-bold text-slate-900">Step 2: Personal, Birth & Career</h2>
              <p class="text-xs text-slate-500">Your Profile ID: <span class="font-bold text-brand-700">{{ createdProfileId() }}</span></p>
            </div>
          </div>

          <form [formGroup]="step2Form" (ngSubmit)="submitStep2()" class="mt-6 space-y-6">
            <!-- Basic & Physical -->
            <div class="grid gap-4 sm:grid-cols-3">
              <div>
                <label class="label">Gender *</label>
                <select formControlName="gender" class="input">
                  <option value="">Select</option>
                  <option value="M">Male (21+ yrs)</option>
                  <option value="F">Female (18+ yrs)</option>
                </select>
              </div>
              <div>
                <label class="label">Date of Birth *</label>
                <input type="date" formControlName="dob" class="input" />
              </div>
              <div>
                <label class="label">Marital Status *</label>
                <select formControlName="maritalStatusId" class="input">
                  <option value="">Select</option>
                  @for (ms of lookups()?.maritalStatuses ?? []; track ms.id) {
                    <option [value]="ms.id">{{ ms.name }}</option>
                  }
                </select>
              </div>
            </div>

            @if (Number(step2Form.controls.maritalStatusId.value) > 1) {
              <div class="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <label class="label">No. of Children</label>
                  <input type="number" formControlName="childrenCount" min="0" class="input" />
                </div>
                <div>
                  <label class="label">Children Details</label>
                  <input type="text" formControlName="childrenDetails" maxlength="500" class="input" />
                </div>
              </div>
            }

            <div class="grid gap-4 sm:grid-cols-4">
              <div>
                <label class="label">Height *</label>
                <select formControlName="heightId" class="input">
                  <option value="">Select</option>
                  @for (h of lookups()?.heights ?? []; track h.id) {
                    <option [value]="h.id">{{ h.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="label">Weight (kg)</label>
                <input type="text" formControlName="weight" maxlength="2" placeholder="e.g. 65" class="input" />
              </div>
              <div>
                <label class="label">Complexion *</label>
                <select formControlName="complexionId" class="input">
                  <option value="">Select</option>
                  @for (c of lookups()?.complexions ?? []; track c.id) {
                    <option [value]="c.id">{{ c.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="label">Body Type *</label>
                <select formControlName="bodyTypeId" class="input">
                  <option value="">Select</option>
                  @for (b of lookups()?.bodyTypes ?? []; track b.id) {
                    <option [value]="b.id">{{ b.name }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <div>
                <label class="label">Physical Status</label>
                <select formControlName="physicalStatus" class="input">
                  <option [value]="1">Normal</option>
                  <option [value]="2">PHC (Physically Challenged)</option>
                </select>
              </div>
              <div class="sm:col-span-2">
                <label class="label">Details if PHC</label>
                <input type="text" formControlName="phcDetails" maxlength="500" class="input" />
              </div>
            </div>

            <!-- Birth & Horoscope -->
            <div class="border-t border-slate-100 pt-4">
              <h3 class="text-sm font-bold uppercase tracking-wider text-brand-700">Birth & Horoscope</h3>
              <div class="mt-3 grid gap-4 sm:grid-cols-4">
                <div>
                  <label class="label">Birth Time</label>
                  <input type="text" formControlName="birthTime" placeholder="e.g. 10:30:am" maxlength="10" class="input" />
                </div>
                <div>
                  <label class="label">Star (Nakshatram)</label>
                  <select formControlName="starId" class="input">
                    <option [value]="0">Select</option>
                    @for (s of lookups()?.stars ?? []; track s.id) {
                      <option [value]="s.id">{{ s.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="label">Padam</label>
                  <select formControlName="padam" class="input">
                    <option value="">Select</option>
                    @for (p of lookups()?.padams ?? []; track p.id) {
                      <option [value]="p.name">{{ p.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="label">Rasi</label>
                  <select formControlName="rasiId" class="input">
                    <option [value]="0">Select</option>
                    @for (r of lookups()?.rasis ?? []; track r.id) {
                      <option [value]="r.id">{{ r.name }}</option>
                    }
                  </select>
                </div>
              </div>
              <div class="mt-3 grid gap-4 sm:grid-cols-4">
                <div>
                  <label class="label">Birth City/Town</label>
                  <input type="text" formControlName="birthPlace" maxlength="50" class="input" />
                </div>
                <div>
                  <label class="label">Birth District</label>
                  <input type="text" formControlName="birthDistrict" maxlength="25" class="input" />
                </div>
                <div>
                  <label class="label">Birth State</label>
                  <input type="text" formControlName="birthState" maxlength="25" class="input" />
                </div>
                <div>
                  <label class="label">Birth Country</label>
                  <input type="text" formControlName="birthCountry" maxlength="25" class="input" />
                </div>
              </div>
            </div>

            <!-- Religion & Caste -->
            <div class="border-t border-slate-100 pt-4">
              <h3 class="text-sm font-bold uppercase tracking-wider text-brand-700">Religion & Community</h3>
              <div class="mt-3 grid gap-4 sm:grid-cols-3">
                <div>
                  <label class="label">Religion *</label>
                  <select formControlName="religionId" (change)="onReligionChange()" class="input">
                    <option value="">Select</option>
                    @for (r of lookups()?.religions ?? []; track r.id) {
                      <option [value]="r.id">{{ r.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="label">Caste *</label>
                  <select formControlName="casteId" (change)="onCasteChange()" class="input">
                    <option value="">Select</option>
                    @for (c of castes(); track c.id) {
                      <option [value]="c.id">{{ c.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="label">Sub Caste</label>
                  <input type="text" formControlName="subCaste" maxlength="25" class="input" />
                </div>
              </div>
              <div class="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="label">Gothram</label>
                  @if (gothrams().length > 0) {
                    <select formControlName="gothram" class="input">
                      <option value="">Select Gothram</option>
                      @for (g of gothrams(); track g.id) {
                        <option [value]="g.id">{{ g.name }}</option>
                      }
                    </select>
                  } @else {
                    <input type="text" formControlName="gothram" maxlength="25" placeholder="Enter Gothram" class="input" />
                  }
                </div>
                <div>
                  <label class="label">Uncle's Gothram</label>
                  <input type="text" formControlName="ug" maxlength="25" class="input" />
                </div>
              </div>
            </div>

            <!-- Education & Career -->
            <div class="border-t border-slate-100 pt-4">
              <h3 class="text-sm font-bold uppercase tracking-wider text-brand-700">Education & Occupation</h3>
              <div class="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="label">Qualification *</label>
                  <select formControlName="qualificationId" class="input">
                    <option value="">Select</option>
                    @for (q of lookups()?.qualifications ?? []; track q.id) {
                      <option [value]="q.id">{{ q.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="label">Qualification Details</label>
                  <input type="text" formControlName="qualificationDetail" maxlength="50" class="input" />
                </div>
                <div>
                  <label class="label">Occupation *</label>
                  <select formControlName="occupationId" class="input">
                    <option value="">Select</option>
                    @for (o of lookups()?.occupations ?? []; track o.id) {
                      <option [value]="o.id">{{ o.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="label">Occupation Details</label>
                  <input type="text" formControlName="occupationDetail" maxlength="50" class="input" />
                </div>
              </div>
              <div class="mt-3 grid gap-4 sm:grid-cols-4">
                <div>
                  <label class="label">Working Place</label>
                  <select formControlName="workingPlaceId" class="input">
                    <option [value]="0">India</option>
                    <option [value]="1">Abroad</option>
                  </select>
                </div>
                <div>
                  <label class="label">Monthly/Annual Income *</label>
                  <input type="number" formControlName="income" min="0" placeholder="Numeric e.g. 50000" class="input" />
                </div>
                <div>
                  <label class="label">Native Place *</label>
                  <select formControlName="nativeDistrictId" class="input">
                    <option value="">Select District</option>
                    @for (d of lookups()?.districts ?? []; track d.id) {
                      <option [value]="d.id">{{ d.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="label">Foreign Matches</label>
                  <select formControlName="foreignInterest" class="input">
                    <option [value]="0">Not Interested</option>
                    <option [value]="1">Interested</option>
                  </select>
                </div>
              </div>
              <div class="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="label">About Yourself</label>
                  <textarea formControlName="aboutYourself" rows="2" maxlength="250" class="input"></textarea>
                </div>
                <div>
                  <label class="label">Partner Requirements</label>
                  <textarea formControlName="requirements" rows="2" maxlength="150" class="input"></textarea>
                </div>
              </div>
            </div>

            <div class="flex justify-end pt-2">
              <button type="submit" [disabled]="step2Form.invalid || saving()"
                      class="rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-700 disabled:opacity-60">
                {{ saving() ? 'Saving...' : 'Save & Continue to Family Details' }}
              </button>
            </div>
          </form>
        }

        @if (step() === 3) {
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 class="font-serif text-2xl font-bold text-slate-900">Step 3: Family, Property & Address</h2>
              <p class="text-xs text-slate-500">Adding family details helps receive more matching responses.</p>
            </div>
            <button type="button" (click)="skipStep3()"
                    class="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
              Skip for Now
            </button>
          </div>

          <form [formGroup]="step3Form" (ngSubmit)="submitStep3()" class="mt-6 space-y-5">
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="label">Father Name</label>
                <input type="text" formControlName="fatherName" maxlength="50" class="input" />
              </div>
              <div>
                <label class="label">Father Occupation</label>
                <input type="text" formControlName="fatherOccupation" maxlength="25" class="input" />
              </div>
              <div>
                <label class="label">Mother Name</label>
                <input type="text" formControlName="motherName" maxlength="50" class="input" />
              </div>
              <div>
                <label class="label">Mother Occupation</label>
                <input type="text" formControlName="motherOccupation" maxlength="25" class="input" />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-4">
              <div>
                <label class="label">Brothers</label>
                <input type="number" formControlName="brothersCount" min="0" class="input" />
              </div>
              <div>
                <label class="label">Brothers Married</label>
                <input type="number" formControlName="brothersMarriedCount" min="0" class="input" />
              </div>
              <div>
                <label class="label">Sisters</label>
                <input type="number" formControlName="sistersCount" min="0" class="input" />
              </div>
              <div>
                <label class="label">Sisters Married</label>
                <input type="number" formControlName="sistersMarriedCount" min="0" class="input" />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <div>
                <label class="label">Property Value</label>
                <input type="number" formControlName="propertyValue" min="0" class="input" />
              </div>
              <div>
                <label class="label">Unit</label>
                <select formControlName="propertyUnit" class="input">
                  <option value="lakhs">Lakhs</option>
                  <option value="crores">Crores</option>
                </select>
              </div>
              <div>
                <label class="label">Property Details</label>
                <input type="text" formControlName="properties" maxlength="250" class="input" />
              </div>
            </div>

            <div>
              <label class="label">Family Details</label>
              <textarea formControlName="familyDetails" rows="2" maxlength="1000" class="input"></textarea>
            </div>

            <div>
              <label class="label">Home Address</label>
              <textarea formControlName="address" rows="2" maxlength="250" class="input"></textarea>
            </div>

            <div class="grid gap-4 sm:grid-cols-4">
              <div>
                <label class="label">City / Town / Village *</label>
                <input type="text" formControlName="city" maxlength="25" class="input" />
              </div>
              <div>
                <label class="label">District *</label>
                <input type="text" formControlName="district" maxlength="25" class="input" />
              </div>
              <div>
                <label class="label">State *</label>
                <input type="text" formControlName="state" maxlength="25" class="input" />
              </div>
              <div>
                <label class="label">Country *</label>
                <input type="text" formControlName="country" maxlength="25" class="input" />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="label">Alternate Mobile (10 digits)</label>
                <input type="tel" formControlName="cell2" maxlength="10" class="input" />
              </div>
              <div>
                <label class="label">Alternate Email</label>
                <input type="email" formControlName="email2" maxlength="50" class="input" />
              </div>
            </div>

            <div class="flex justify-end pt-2">
              <button type="submit" [disabled]="step3Form.invalid || saving()"
                      class="rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-700 disabled:opacity-60">
                {{ saving() ? 'Completing...' : 'Complete Registration' }}
              </button>
            </div>
          </form>
        }

        @if (step() === 4) {
          <div class="py-8 text-center">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
              &#10003;
            </div>
            <h2 class="mt-4 font-serif text-3xl font-bold text-slate-900">Profile Registered Successfully!</h2>
            <p class="mt-2 text-sm text-slate-600">
              Your Jeelakarrabellam Profile ID is
              <span class="rounded bg-brand-100 px-2.5 py-1 text-base font-bold text-brand-700">{{ createdProfileId() }}</span>
            </p>
            <p class="mt-3 text-xs text-slate-500">
              You are already signed in. Next, you can explore your dashboard or upload photos once photo management is enabled.
            </p>
            <div class="mt-6 flex justify-center gap-4">
              <a routerLink="/dashboard"
                 class="rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow hover:bg-brand-700">
                Go to Dashboard
              </a>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .label { @apply block text-xs font-semibold uppercase tracking-wider text-slate-600; }
    .input { @apply mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200; }
  `]
})
export class RegistrationWizardComponent implements OnInit {
  protected readonly Number = Number;
  private readonly fb = inject(FormBuilder);
  private readonly lookupService = inject(LookupService);
  private readonly registrationService = inject(RegistrationService);
  private readonly auth = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly step = signal<1 | 2 | 3 | 4>(1);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly createdProfileId = signal<string>('');
  readonly lookups = signal<AllLookups | null>(null);
  readonly castes = signal<CasteLookup[]>([]);
  readonly gothrams = signal<GothramLookup[]>([]);

  readonly step1Form = this.fb.nonNullable.group(
    {
      surName: ['', [Validators.required, Validators.maxLength(25)]],
      name: ['', [Validators.required, Validators.maxLength(50)]],
      email1: ['', [Validators.email, Validators.maxLength(50)]],
      confirmEmail1: [''],
      cell1: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      confirmCell1: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(64)]],
      postedById: ['', [Validators.required]]
    },
    { validators: [matchFields('cell1', 'confirmCell1'), matchFields('email1', 'confirmEmail1')] }
  );

  readonly step2Form = this.fb.nonNullable.group({
    gender: ['', [Validators.required]],
    maritalStatusId: ['', [Validators.required]],
    childrenCount: [0],
    childrenDetails: [''],
    heightId: ['', [Validators.required]],
    weight: [''],
    complexionId: ['', [Validators.required]],
    bodyTypeId: ['', [Validators.required]],
    physicalStatus: [1],
    phcDetails: [''],
    dob: ['', [Validators.required]],
    birthTime: [''],
    birthPlace: [''],
    birthDistrict: [''],
    birthState: [''],
    birthCountry: [''],
    starId: [0],
    padam: [''],
    rasiId: [0],
    birthDetailsNote: [''],
    religionId: ['', [Validators.required]],
    casteId: ['', [Validators.required]],
    subCaste: [''],
    gothram: [''],
    ug: [''],
    qualificationId: ['', [Validators.required]],
    qualificationDetail: [''],
    occupationId: ['', [Validators.required]],
    occupationDetail: [''],
    workingPlaceId: [0],
    income: [0],
    officeAddress: [''],
    officeCity: [''],
    officeDistrict: [''],
    officeState: [''],
    officeCountry: [''],
    aboutYourself: [''],
    nativeDistrictId: ['', [Validators.required]],
    foreignInterest: [0],
    requirements: ['']
  });

  readonly step3Form = this.fb.nonNullable.group({
    fatherName: [''],
    fatherOccupation: [''],
    fatherOccupationAddress: [''],
    motherName: [''],
    motherOccupation: [''],
    motherOccupationAddress: [''],
    brothersCount: [0],
    brothersMarriedCount: [0],
    sistersCount: [0],
    sistersMarriedCount: [0],
    familyDetails: [''],
    propertyValue: [0],
    propertyUnit: ['lakhs' as 'lakhs' | 'crores'],
    properties: [''],
    address: [''],
    city: ['', [Validators.required, Validators.maxLength(25)]],
    district: ['', [Validators.required, Validators.maxLength(25)]],
    state: ['', [Validators.required, Validators.maxLength(25)]],
    country: ['India', [Validators.required, Validators.maxLength(25)]],
    cell2: ['', [Validators.pattern(/^$|^\d{10}$/)]],
    phone1: [''],
    phone2: [''],
    email2: ['', [Validators.email, Validators.maxLength(50)]]
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.lookupService.getAllLookups().subscribe({
      next: data => this.lookups.set(data)
    });

    const member = this.auth.member();
    if (member && member.needsProfileCompletion) {
      this.createdProfileId.set(member.id);
      this.step.set(2);
    }
  }

  onReligionChange(): void {
    const rid = this.step2Form.controls.religionId.value;
    this.step2Form.controls.casteId.setValue('');
    this.gothrams.set([]);
    if (!rid) {
      this.castes.set([]);
      return;
    }
    this.lookupService.getCastes(Number(rid)).subscribe(list => this.castes.set(list));
  }

  onCasteChange(): void {
    const cid = this.step2Form.controls.casteId.value;
    this.step2Form.controls.gothram.setValue('');
    if (!cid) {
      this.gothrams.set([]);
      return;
    }
    this.lookupService.getGothrams(Number(cid)).subscribe(list => this.gothrams.set(list));
  }

  submitStep1(): void {
    if (this.step1Form.invalid) {
      return;
    }
    this.saving.set(true);
    this.errorMessage.set(null);

    const v = this.step1Form.getRawValue();
    this.registrationService.submitStep1({
      surName: v.surName,
      name: v.name,
      email1: v.email1 || undefined,
      cell1: v.cell1,
      password: v.password,
      postedById: Number(v.postedById)
    }).subscribe({
      next: res => {
        this.saving.set(false);
        this.createdProfileId.set(res.profileId);
        this.step.set(2);
      },
      error: err => {
        this.saving.set(false);
        this.errorMessage.set(err?.error?.detail || 'Registration step 1 failed.');
      }
    });
  }

  submitStep2(): void {
    if (this.step2Form.invalid) {
      return;
    }
    this.saving.set(true);
    this.errorMessage.set(null);

    const v = this.step2Form.getRawValue();
    this.registrationService.submitStep2({
      gender: v.gender as 'M' | 'F',
      maritalStatusId: Number(v.maritalStatusId),
      childrenCount: Number(v.childrenCount || 0),
      childrenDetails: v.childrenDetails,
      heightId: Number(v.heightId),
      weight: v.weight,
      complexionId: Number(v.complexionId),
      bodyTypeId: Number(v.bodyTypeId),
      physicalStatus: Number(v.physicalStatus),
      phcDetails: v.phcDetails,
      dob: v.dob,
      birthTime: v.birthTime,
      birthPlace: v.birthPlace,
      birthDistrict: v.birthDistrict,
      birthState: v.birthState,
      birthCountry: v.birthCountry,
      starId: Number(v.starId || 0),
      padam: v.padam,
      rasiId: Number(v.rasiId || 0),
      birthDetailsNote: v.birthDetailsNote,
      religionId: Number(v.religionId),
      casteId: Number(v.casteId),
      subCaste: v.subCaste,
      gothram: v.gothram,
      ug: v.ug,
      qualificationId: Number(v.qualificationId),
      qualificationDetail: v.qualificationDetail,
      occupationId: Number(v.occupationId),
      occupationDetail: v.occupationDetail,
      workingPlaceId: Number(v.workingPlaceId),
      income: Number(v.income || 0),
      officeAddress: v.officeAddress,
      officeCity: v.officeCity,
      officeDistrict: v.officeDistrict,
      officeState: v.officeState,
      officeCountry: v.officeCountry,
      aboutYourself: v.aboutYourself,
      nativeDistrictId: Number(v.nativeDistrictId),
      foreignInterest: Number(v.foreignInterest),
      requirements: v.requirements
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.step.set(3);
      },
      error: err => {
        this.saving.set(false);
        this.errorMessage.set(err?.error?.detail || 'Could not save personal details.');
      }
    });
  }

  submitStep3(): void {
    if (this.step3Form.invalid) {
      return;
    }
    this.saving.set(true);
    this.errorMessage.set(null);

    const v = this.step3Form.getRawValue();
    this.registrationService.submitStep3({
      ...v,
      brothersCount: Number(v.brothersCount || 0),
      brothersMarriedCount: Number(v.brothersMarriedCount || 0),
      sistersCount: Number(v.sistersCount || 0),
      sistersMarriedCount: Number(v.sistersMarriedCount || 0),
      propertyValue: Number(v.propertyValue || 0),
      cell2: v.cell2 || undefined,
      email2: v.email2 || undefined
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.step.set(4);
      },
      error: err => {
        this.saving.set(false);
        this.errorMessage.set(err?.error?.detail || 'Could not save family details.');
      }
    });
  }

  skipStep3(): void {
    this.step.set(4);
  }
}
