import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LookupService } from '../../core/services/lookup.service';
import { MyProfileService } from '../../core/services/my-profile.service';
import { ProfileSearchService } from '../../core/services/profile-search.service';
import { AuthService } from '../../core/services/auth.service';
import { AllLookups, CasteLookup, GothramLookup } from '../../core/models/lookup.models';
import { MyProfile, PhotoItem } from '../../core/models/my-profile.models';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-serif text-3xl font-bold text-slate-900">Manage My Profile</h1>
          <p class="mt-1 text-sm text-slate-500">Update details, upload photos, and control privacy settings.</p>
        </div>
        @if (profile(); as p) {
          <a [routerLink]="['/profiles', p.id]"
             target="_blank"
             rel="noopener noreferrer"
             class="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100">
            Preview Public Profile
          </a>
        }
      </div>

      <!-- Tabs -->
      <div class="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button type="button" (click)="activeTab.set('edit')" class="tab-btn"
                [class.tab-active]="activeTab() === 'edit'">Edit Details</button>
        <button type="button" (click)="activeTab.set('photos')" class="tab-btn"
                [class.tab-active]="activeTab() === 'photos'">Photos &amp; Lock</button>
        <button type="button" (click)="activeTab.set('privacy')" class="tab-btn"
                [class.tab-active]="activeTab() === 'privacy'">Privacy &amp; Account</button>
        <button type="button" (click)="activeTab.set('password')" class="tab-btn"
                [class.tab-active]="activeTab() === 'password'">Change Password</button>
      </div>

      @if (statusMsg()) {
        <div class="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {{ statusMsg() }}
        </div>
      }
      @if (errorMsg()) {
        <div class="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {{ errorMsg() }}
        </div>
      }

      @if (loading()) {
        <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading your profile...
        </div>
      } @else {
        @if (activeTab() === 'edit') {
          <form [formGroup]="editForm" (ngSubmit)="saveProfile()"
                class="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <h2 class="section-heading">Basic &amp; Personal Details</h2>
              <div class="grid gap-x-8 gap-y-3 md:grid-cols-2">
                <div class="field-row"><label class="field-label">Sur Name *</label><input type="text" formControlName="surName" class="field-input" /></div>
                <div class="field-row"><label class="field-label">Name *</label><input type="text" formControlName="name" class="field-input" /></div>
                <div class="field-row">
                  <label class="field-label">Gender</label>
                  <select formControlName="gender" class="field-input">
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                  </select>
                </div>
                <div class="field-row"><label class="field-label">DOB *</label><input type="date" formControlName="dob" class="field-input" /></div>
                <div class="field-row">
                  <label class="field-label">Marital Status *</label>
                  <select formControlName="maritalStatusId" class="field-input">
                    @for (ms of lookups()?.maritalStatuses ?? []; track ms.id) {
                      <option [value]="ms.id">{{ ms.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Height *</label>
                  <select formControlName="heightId" class="field-input">
                    @for (h of lookups()?.heights ?? []; track h.id) {
                      <option [value]="h.id">{{ h.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row"><label class="field-label">Weight (kg)</label><input type="text" formControlName="weight" maxlength="2" class="field-input" /></div>
                <div class="field-row">
                  <label class="field-label">Complexion *</label>
                  <select formControlName="complexionId" class="field-input">
                    @for (c of lookups()?.complexions ?? []; track c.id) {
                      <option [value]="c.id">{{ c.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Body Type *</label>
                  <select formControlName="bodyTypeId" class="field-input">
                    @for (b of lookups()?.bodyTypes ?? []; track b.id) {
                      <option [value]="b.id">{{ b.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Physical Status</label>
                  <select formControlName="physicalStatus" class="field-input">
                    <option [value]="1">Normal</option>
                    <option [value]="2">PHC</option>
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Posted By *</label>
                  <select formControlName="postedById" class="field-input">
                    @for (pb of lookups()?.postedByOptions ?? []; track pb.id) {
                      <option [value]="pb.id">{{ pb.name }}</option>
                    }
                  </select>
                </div>
              </div>
            </div>

            <div class="border-t border-slate-100 pt-5">
              <h2 class="section-heading">Religion, Caste &amp; Horoscope</h2>
              <div class="grid gap-x-8 gap-y-3 md:grid-cols-2">
                <div class="field-row">
                  <label class="field-label">Religion *</label>
                  <select formControlName="religionId" (change)="onReligionChange()" class="field-input">
                    @for (r of lookups()?.religions ?? []; track r.id) {
                      <option [value]="r.id">{{ r.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Caste *</label>
                  <select formControlName="casteId" (change)="onCasteChange()" class="field-input">
                    @for (c of castes(); track c.id) {
                      <option [value]="c.id">{{ c.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row"><label class="field-label">Sub Caste</label><input type="text" formControlName="subCaste" class="field-input" /></div>
                <div class="field-row">
                  <label class="field-label">Gothram</label>
                  @if (gothrams().length > 0) {
                    <select formControlName="gothram" class="field-input">
                      <option value="">Select</option>
                      @for (g of gothrams(); track g.id) {
                        <option [value]="g.id">{{ g.name }}</option>
                      }
                    </select>
                  } @else {
                    <input type="text" formControlName="gothram" class="field-input" />
                  }
                </div>
                <div class="field-row">
                  <label class="field-label">Star</label>
                  <select formControlName="starId" class="field-input">
                    <option [value]="0">Select</option>
                    @for (s of lookups()?.stars ?? []; track s.id) {
                      <option [value]="s.id">{{ s.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Padam</label>
                  <select formControlName="padam" class="field-input">
                    <option value="">Select</option>
                    @for (p of lookups()?.padams ?? []; track p.id) {
                      <option [value]="p.name">{{ p.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Rasi</label>
                  <select formControlName="rasiId" class="field-input">
                    <option [value]="0">Select</option>
                    @for (r of lookups()?.rasis ?? []; track r.id) {
                      <option [value]="r.id">{{ r.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row"><label class="field-label">Birth Time</label><input type="text" formControlName="birthTime" class="field-input" /></div>
              </div>
            </div>

            <div class="border-t border-slate-100 pt-5">
              <h2 class="section-heading">Education &amp; Career</h2>
              <div class="grid gap-x-8 gap-y-3 md:grid-cols-2">
                <div class="field-row">
                  <label class="field-label">Qualification *</label>
                  <select formControlName="qualificationId" class="field-input">
                    @for (q of lookups()?.qualifications ?? []; track q.id) {
                      <option [value]="q.id">{{ q.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row"><label class="field-label">Qual. Detail</label><input type="text" formControlName="qualificationDetail" class="field-input" /></div>
                <div class="field-row">
                  <label class="field-label">Occupation *</label>
                  <select formControlName="occupationId" class="field-input">
                    @for (o of lookups()?.occupations ?? []; track o.id) {
                      <option [value]="o.id">{{ o.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row"><label class="field-label">Occ. Detail</label><input type="text" formControlName="occupationDetail" class="field-input" /></div>
                <div class="field-row"><label class="field-label">Income</label><input type="number" formControlName="income" class="field-input" /></div>
                <div class="field-row">
                  <label class="field-label">Working Place</label>
                  <select formControlName="workingPlaceId" class="field-input">
                    <option [value]="0">India</option>
                    <option [value]="1">Abroad</option>
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Native Place *</label>
                  <select formControlName="nativeDistrictId" class="field-input">
                    @for (d of lookups()?.districts ?? []; track d.id) {
                      <option [value]="d.id">{{ d.name }}</option>
                    }
                  </select>
                </div>
                <div class="field-row">
                  <label class="field-label">Foreign Matches</label>
                  <select formControlName="foreignInterest" class="field-input">
                    <option [value]="0">Not Interested</option>
                    <option [value]="1">Interested</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="border-t border-slate-100 pt-5">
              <h2 class="section-heading">Family Details</h2>
              <div class="grid gap-x-8 gap-y-3 md:grid-cols-2">
                <div class="field-row"><label class="field-label">Father Name</label><input type="text" formControlName="fatherName" class="field-input" /></div>
                <div class="field-row"><label class="field-label">Father Occupation</label><input type="text" formControlName="fatherOccupation" class="field-input" /></div>
                <div class="field-row"><label class="field-label">Mother Name</label><input type="text" formControlName="motherName" class="field-input" /></div>
                <div class="field-row"><label class="field-label">Mother Occupation</label><input type="text" formControlName="motherOccupation" class="field-input" /></div>
              </div>
            </div>

            <div class="border-t border-slate-100 pt-5">
              <h2 class="section-heading">Residence &amp; Location</h2>
              <div class="grid gap-x-8 gap-y-3 md:grid-cols-2">
                <div class="field-row"><label class="field-label">City *</label><input type="text" formControlName="city" class="field-input" /></div>
                <div class="field-row"><label class="field-label">District *</label><input type="text" formControlName="district" class="field-input" /></div>
                <div class="field-row"><label class="field-label">State *</label><input type="text" formControlName="state" class="field-input" /></div>
                <div class="field-row"><label class="field-label">Country *</label><input type="text" formControlName="country" class="field-input" /></div>
              </div>
            </div>

            <div class="border-t border-slate-100 pt-5">
              <h2 class="section-heading">Property &amp; About</h2>
              <div class="grid gap-x-8 gap-y-3 md:grid-cols-2">
                <div class="field-row"><label class="field-label">Property Value</label><input type="number" formControlName="propertyValue" class="field-input" /></div>
                <div class="field-row">
                  <label class="field-label">Unit</label>
                  <select formControlName="propertyUnit" class="field-input">
                    <option value="lakhs">Lakhs</option>
                    <option value="crores">Crores</option>
                  </select>
                </div>
                <div class="field-row md:col-span-2"><label class="field-label">Property Details</label><input type="text" formControlName="properties" class="field-input" /></div>
                <div class="field-row-top"><label class="field-label pt-2">About Yourself</label><textarea formControlName="aboutYourself" rows="2" class="field-input"></textarea></div>
                <div class="field-row-top"><label class="field-label pt-2">Partner Req.</label><textarea formControlName="requirements" rows="2" class="field-input"></textarea></div>
              </div>
            </div>

            <div class="flex justify-end">
              <button type="submit" [disabled]="editForm.invalid || saving()"
                      class="rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow hover:bg-brand-700 disabled:opacity-60">
                {{ saving() ? 'Saving Changes...' : 'Save Profile Changes' }}
              </button>
            </div>
          </form>
        }

        @if (activeTab() === 'photos') {
          <div class="grid gap-6 md:grid-cols-2">
            <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 class="font-serif text-xl font-bold text-slate-900">Upload Photos (Max 2)</h2>
              <p class="mt-1 text-xs text-slate-500">Supported: JPG, PNG, WEBP up to 5 MB.</p>

              <div class="mt-4">
                <input type="file" accept=".jpg,.jpeg,.png,.webp" (change)="onFileSelected($event)"
                       [disabled]="photos().length >= 2 || uploading()"
                       class="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-xs file:font-bold file:text-brand-700 hover:file:bg-brand-100" />
              </div>

              <div class="mt-6 grid grid-cols-2 gap-4">
                @for (photo of photos(); track photo.fileName) {
                  <div class="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    <img [src]="mediaUrl(photo.url)" [alt]="photo.fileName" class="h-40 w-full object-cover" />
                    <div class="flex items-center justify-between p-2">
                      <span class="truncate text-[11px] text-slate-500">{{ photo.fileName }}</span>
                      <button type="button" (click)="removePhoto(photo.fileName)"
                              class="text-xs font-bold text-red-600 hover:underline">Delete</button>
                    </div>
                  </div>
                } @empty {
                  <p class="col-span-2 text-sm text-slate-500">No photos uploaded yet.</p>
                }
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 class="font-serif text-xl font-bold text-slate-900">Photo Password Lock</h2>
              <p class="mt-1 text-xs text-slate-500">
                Set a password to hide your photos from search results until you share it. Leave blank and save to remove the lock.
              </p>

              <form [formGroup]="photoPwForm" (ngSubmit)="savePhotoPassword()" class="mt-5 space-y-4">
                <div>
                  <label class="label">Photo Password</label>
                  <input type="text" formControlName="photoPassword" maxlength="25" placeholder="Leave blank to unlock" class="input" />
                </div>
                <button type="submit" [disabled]="saving()"
                        class="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700">
                  Update Photo Lock
                </button>
              </form>
            </div>
          </div>
        }

        @if (activeTab() === 'privacy') {
          <div class="space-y-6">
            <!-- Contact Verification -->
            @if (profile(); as p) {
              <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 class="font-serif text-xl font-bold text-slate-900">Contact Verification</h2>
                <p class="mt-1 text-xs text-slate-500">
                  Verify your mobile numbers and email addresses to receive notifications and increase member trust.
                </p>

                @if (verifyDevInfo(); as dev) {
                  <div class="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    @if (dev.otp) {
                      <span>Dev OTP: <strong class="font-mono">{{ dev.otp }}</strong></span>
                    }
                    @if (dev.url) {
                      <span>
                        Dev Email Link:
                        <a [href]="dev.url" class="font-semibold underline">Open verification link</a>
                      </span>
                    }
                  </div>
                }

                <div class="mt-5 grid gap-4 md:grid-cols-2">
                  <!-- Mobile Slots -->
                  <div class="rounded-xl border border-slate-200 p-4">
                    <div class="flex items-center justify-between">
                      <div>
                        <span class="block text-xs font-bold uppercase text-slate-500">Primary Mobile</span>
                        <span class="text-sm font-semibold text-slate-800">{{ p.cell1 || 'Not provided' }}</span>
                      </div>
                      @if (p.cell1Verified) {
                        <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Verified</span>
                      } @else if (p.cell1) {
                        <button type="button" (click)="sendMobileOtp(1)" [disabled]="verifying()"
                                class="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700">
                          Send OTP
                        </button>
                      }
                    </div>
                    @if (otpSlot() === 1) {
                      <div class="mt-3 flex gap-2">
                        <input type="text" [(ngModel)]="otpCode" maxlength="6" placeholder="6-digit OTP"
                               class="w-36 rounded-lg border border-slate-300 px-3 py-1.5 text-xs" />
                        <button type="button" (click)="confirmMobileOtp(1)" [disabled]="verifying()"
                                class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
                          Verify
                        </button>
                      </div>
                    }

                    @if (p.cell2) {
                      <div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <div>
                          <span class="block text-xs font-bold uppercase text-slate-500">Secondary Mobile</span>
                          <span class="text-sm font-semibold text-slate-800">{{ p.cell2 }}</span>
                        </div>
                        @if (p.cell2Verified) {
                          <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Verified</span>
                        } @else {
                          <button type="button" (click)="sendMobileOtp(2)" [disabled]="verifying()"
                                  class="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700">
                            Send OTP
                          </button>
                        }
                      </div>
                      @if (otpSlot() === 2) {
                        <div class="mt-3 flex gap-2">
                          <input type="text" [(ngModel)]="otpCode" maxlength="6" placeholder="6-digit OTP"
                                 class="w-36 rounded-lg border border-slate-300 px-3 py-1.5 text-xs" />
                          <button type="button" (click)="confirmMobileOtp(2)" [disabled]="verifying()"
                                  class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
                            Verify
                          </button>
                        </div>
                      }
                    }
                  </div>

                  <!-- Email Slots -->
                  <div class="rounded-xl border border-slate-200 p-4">
                    <div class="flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <span class="block text-xs font-bold uppercase text-slate-500">Primary Email</span>
                        <span class="block truncate text-sm font-semibold text-slate-800">{{ p.email1 || 'Not provided' }}</span>
                      </div>
                      @if (p.email1Verified) {
                        <span class="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Verified</span>
                      } @else if (p.email1) {
                        <button type="button" (click)="sendEmailVerification(1)" [disabled]="verifying()"
                                class="shrink-0 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700">
                          Send Link
                        </button>
                      }
                    </div>

                    @if (p.email2) {
                      <div class="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <div class="min-w-0">
                          <span class="block text-xs font-bold uppercase text-slate-500">Secondary Email</span>
                          <span class="block truncate text-sm font-semibold text-slate-800">{{ p.email2 }}</span>
                        </div>
                        @if (p.email2Verified) {
                          <span class="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Verified</span>
                        } @else {
                          <button type="button" (click)="sendEmailVerification(2)" [disabled]="verifying()"
                                  class="shrink-0 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700">
                            Send Link
                          </button>
                        }
                      </div>
                    }
                  </div>
                </div>
              </div>
            }

            <div class="grid gap-6 md:grid-cols-2">
            <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 class="font-serif text-xl font-bold text-slate-900">Profile &amp; Contact Visibility</h2>
              <form [formGroup]="privacyForm" (ngSubmit)="savePrivacy()" class="mt-4 space-y-4">
                <label class="flex items-start gap-3 rounded-xl border border-slate-200 p-3">
                  <input type="checkbox" formControlName="isHidden" class="mt-1 rounded text-brand-600" />
                  <div>
                    <span class="block text-sm font-semibold text-slate-800">Hide Profile from Search Results</span>
                    <span class="block text-xs text-slate-500">Temporarily pause appearing in member searches.</span>
                  </div>
                </label>

                <label class="flex items-start gap-3 rounded-xl border border-slate-200 p-3">
                  <input type="checkbox" formControlName="isContactVisible" class="mt-1 rounded text-brand-600" />
                  <div>
                    <span class="block text-sm font-semibold text-slate-800">Allow Verified Subscribers to View Contact</span>
                    <span class="block text-xs text-slate-500">Turn off to restrict your phone and email from contact unlocks.</span>
                  </div>
                </label>

                <button type="submit" [disabled]="saving()"
                        class="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700">
                  Save Privacy Settings
                </button>
              </form>
            </div>

            <div class="rounded-2xl border border-red-200 bg-red-50/40 p-6">
              <h2 class="font-serif text-xl font-bold text-red-800">Deactivate / Delete Profile</h2>
              <p class="mt-2 text-xs leading-relaxed text-red-700">
                Per site policy, profiles can only be deleted after 90 days from the date of creation.
                Deactivating removes your profile from searches and marks active shortlists inactive.
              </p>
              <button type="button" (click)="deactivateProfile()" [disabled]="saving()"
                      class="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60">
                Delete My Profile
              </button>
            </div>
            </div>
          </div>
        }

        @if (activeTab() === 'password') {
          <div class="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="font-serif text-xl font-bold text-slate-900">Change Password</h2>
            <p class="mt-1 text-xs text-slate-500">
              Update your account login password. Choose a password with at least 6 characters.
            </p>
            <form [formGroup]="pwForm" (ngSubmit)="changePassword()" class="mt-5 space-y-4">
              <div>
                <label class="label">Current Password</label>
                <input type="password" formControlName="currentPassword" placeholder="Enter current password" class="input" />
              </div>
              <div>
                <label class="label">New Password</label>
                <input type="password" formControlName="newPassword" placeholder="Minimum 6 characters" class="input" />
              </div>
              <button type="submit" [disabled]="pwForm.invalid || saving()"
                      class="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60">
                {{ saving() ? 'Updating...' : 'Update Password' }}
              </button>
            </form>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .tab-btn { @apply rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-100; }
    .tab-active { @apply border-brand-600 bg-brand-600 text-white hover:bg-brand-700; }
    .label { @apply block text-xs font-semibold uppercase tracking-wider text-slate-600; }
    .input { @apply mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none; }
    .section-heading { @apply mb-3.5 text-sm font-bold uppercase tracking-wider text-brand-700; }
    .field-row { @apply grid grid-cols-[135px_1fr] items-center gap-3; }
    .field-row-top { @apply grid grid-cols-[135px_1fr] items-start gap-3; }
    .field-label { @apply text-xs font-semibold uppercase tracking-wider text-slate-600; }
    .field-input { @apply w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none; }
  `]
})
export class MyProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly lookupService = inject(LookupService);
  private readonly myProfileService = inject(MyProfileService);
  private readonly searchService = inject(ProfileSearchService);
  private readonly auth = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly activeTab = signal<'edit' | 'photos' | 'privacy' | 'password'>('edit');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly uploading = signal(false);
  readonly verifying = signal(false);
  readonly otpSlot = signal<1 | 2 | null>(null);
  readonly verifyDevInfo = signal<{ otp?: string | null; url?: string | null } | null>(null);
  otpCode = '';
  readonly statusMsg = signal<string | null>(null);
  readonly errorMsg = signal<string | null>(null);
  readonly profile = signal<MyProfile | null>(null);
  readonly photos = signal<PhotoItem[]>([]);
  readonly lookups = signal<AllLookups | null>(null);
  readonly castes = signal<CasteLookup[]>([]);
  readonly gothrams = signal<GothramLookup[]>([]);

  readonly editForm = this.fb.nonNullable.group({
    surName: ['', Validators.required],
    name: ['', Validators.required],
    gender: ['M'],
    dob: ['', Validators.required],
    maritalStatusId: [1, Validators.required],
    childrenCount: [0],
    childrenDetails: [''],
    heightId: [1, Validators.required],
    weight: [''],
    complexionId: [1, Validators.required],
    bodyTypeId: [1, Validators.required],
    physicalStatus: [1],
    phcDetails: [''],
    birthTime: [''],
    birthPlace: [''],
    birthDistrict: [''],
    birthState: [''],
    birthCountry: [''],
    starId: [0],
    padam: [''],
    rasiId: [0],
    birthDetailsNote: [''],
    religionId: [1, Validators.required],
    casteId: [1, Validators.required],
    subCaste: [''],
    gothram: [''],
    ug: [''],
    qualificationId: [1, Validators.required],
    qualificationDetail: [''],
    occupationId: [1, Validators.required],
    occupationDetail: [''],
    workingPlaceId: [0],
    income: [0],
    officeAddress: [''],
    officeCity: [''],
    officeDistrict: [''],
    officeState: [''],
    officeCountry: [''],
    aboutYourself: [''],
    nativeDistrictId: [1, Validators.required],
    foreignInterest: [0],
    requirements: [''],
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
    city: ['', Validators.required],
    district: ['', Validators.required],
    state: ['', Validators.required],
    country: ['', Validators.required],
    phone1: [''],
    phone2: [''],
    postedById: [1, Validators.required]
  });

  readonly photoPwForm = this.fb.nonNullable.group({
    photoPassword: ['']
  });

  readonly privacyForm = this.fb.nonNullable.group({
    isHidden: [false],
    isContactVisible: [true]
  });

  readonly pwForm = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.lookupService.getAllLookups().subscribe(l => this.lookups.set(l));
    this.myProfileService.getMyProfile().subscribe({
      next: p => {
        this.profile.set(p);
        this.photos.set(p.photos);
        const unit: 'lakhs' | 'crores' = p.propertyValue > 0 && p.propertyValue < 1 ? 'lakhs' : 'crores';
        const pvDisplay = unit === 'lakhs' ? Math.round(p.propertyValue * 100) : p.propertyValue;

        this.editForm.patchValue({
          ...p,
          dob: p.dob ?? '',
          propertyValue: pvDisplay,
          propertyUnit: unit
        });

        if (p.gender) {
          this.editForm.controls.gender.disable();
        }

        if (p.religionId) {
          this.lookupService.getCastes(p.religionId).subscribe(c => {
            this.castes.set(c);
            this.editForm.controls.casteId.setValue(p.casteId);
          });
        }
        if (p.casteId) {
          this.lookupService.getGothrams(p.casteId).subscribe(g => {
            this.gothrams.set(g);
            this.editForm.controls.gothram.setValue(p.gothram);
          });
        }

        this.photoPwForm.patchValue({ photoPassword: p.photoPassword });
        this.privacyForm.patchValue({
          isHidden: p.isHidden,
          isContactVisible: p.isContactVisible
        });
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Unable to load your profile.');
        this.loading.set(false);
      }
    });
  }

  onReligionChange(): void {
    const rid = Number(this.editForm.controls.religionId.value);
    this.editForm.controls.casteId.setValue(0);
    this.gothrams.set([]);
    this.lookupService.getCastes(rid).subscribe(c => this.castes.set(c));
  }

  onCasteChange(): void {
    const cid = Number(this.editForm.controls.casteId.value);
    this.editForm.controls.gothram.setValue('');
    this.lookupService.getGothrams(cid).subscribe(g => this.gothrams.set(g));
  }

  saveProfile(): void {
    if (this.editForm.invalid) {
      return;
    }
    this.saving.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);

    const v = this.editForm.getRawValue();
    this.myProfileService.updateMyProfile({
      ...v,
      maritalStatusId: Number(v.maritalStatusId),
      heightId: Number(v.heightId),
      complexionId: Number(v.complexionId),
      bodyTypeId: Number(v.bodyTypeId),
      physicalStatus: Number(v.physicalStatus),
      starId: Number(v.starId),
      rasiId: Number(v.rasiId),
      religionId: Number(v.religionId),
      casteId: Number(v.casteId),
      qualificationId: Number(v.qualificationId),
      occupationId: Number(v.occupationId),
      workingPlaceId: Number(v.workingPlaceId),
      income: Number(v.income),
      nativeDistrictId: Number(v.nativeDistrictId),
      foreignInterest: Number(v.foreignInterest),
      postedById: Number(v.postedById),
      propertyValue: Number(v.propertyValue)
    }).subscribe({
      next: res => {
        this.saving.set(false);
        this.statusMsg.set(res.message);
        this.auth.refreshCurrentMember().subscribe();
      },
      error: err => {
        this.saving.set(false);
        this.errorMsg.set(err?.error?.detail || 'Could not update profile.');
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.uploading.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);

    this.myProfileService.uploadPhoto(file).subscribe({
      next: photo => {
        this.uploading.set(false);
        this.photos.update(list => [...list, photo]);
        this.statusMsg.set('Photo uploaded successfully. It will appear after verification.');
        input.value = '';
      },
      error: err => {
        this.uploading.set(false);
        this.errorMsg.set(err?.error?.detail || 'Photo upload failed.');
        input.value = '';
      }
    });
  }

  removePhoto(fileName: string): void {
    this.statusMsg.set(null);
    this.errorMsg.set(null);

    this.myProfileService.deletePhoto(fileName).subscribe({
      next: res => {
        this.photos.update(list => list.filter(x => x.fileName !== fileName));
        this.statusMsg.set(res.message);
      },
      error: err => {
        this.errorMsg.set(err?.error?.detail || 'Failed to delete photo.');
      }
    });
  }

  savePhotoPassword(): void {
    this.saving.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);

    this.myProfileService.updatePhotoPassword(this.photoPwForm.controls.photoPassword.value).subscribe({
      next: res => {
        this.saving.set(false);
        this.statusMsg.set(res.message);
      },
      error: () => {
        this.saving.set(false);
        this.errorMsg.set('Could not update photo password.');
      }
    });
  }

  savePrivacy(): void {
    this.saving.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);

    const { isHidden, isContactVisible } = this.privacyForm.getRawValue();
    this.myProfileService.updatePrivacy(isHidden, isContactVisible).subscribe({
      next: res => {
        this.saving.set(false);
        this.statusMsg.set(res.message);
      },
      error: () => {
        this.saving.set(false);
        this.errorMsg.set('Could not update privacy settings.');
      }
    });
  }

  changePassword(): void {
    if (this.pwForm.invalid) {
      return;
    }
    this.saving.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);

    this.auth.changePassword(this.pwForm.getRawValue()).subscribe({
      next: res => {
        this.saving.set(false);
        this.statusMsg.set(res.message);
        this.pwForm.reset();
      },
      error: err => {
        this.saving.set(false);
        this.errorMsg.set(err?.error?.detail || 'Could not update password.');
      }
    });
  }

  deactivateProfile(): void {
    if (!confirm('Are you sure you want to permanently deactivate your profile?')) {
      return;
    }
    this.saving.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);

    this.myProfileService.deleteProfile().subscribe({
      next: () => {
        this.saving.set(false);
        this.auth.logout();
      },
      error: err => {
        this.saving.set(false);
        this.errorMsg.set(err?.error?.detail || 'Could not deactivate profile.');
      }
    });
  }

  mediaUrl(url: string): string {
    return this.searchService.resolveMediaUrl(url) ?? '';
  }

  sendEmailVerification(slot: 1 | 2): void {
    this.verifying.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);
    this.verifyDevInfo.set(null);

    this.myProfileService.sendEmailVerification(slot).subscribe({
      next: res => {
        this.verifying.set(false);
        this.statusMsg.set(res.message);
        if (res.devVerificationUrl) {
          this.verifyDevInfo.set({ url: res.devVerificationUrl });
        }
      },
      error: err => {
        this.verifying.set(false);
        this.errorMsg.set(err?.error?.detail || 'Could not send verification email.');
      }
    });
  }

  sendMobileOtp(slot: 1 | 2): void {
    this.verifying.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);
    this.verifyDevInfo.set(null);

    this.myProfileService.sendMobileOtp(slot).subscribe({
      next: res => {
        this.verifying.set(false);
        this.otpSlot.set(slot);
        this.otpCode = '';
        this.statusMsg.set(res.message);
        if (res.devVerificationToken) {
          this.verifyDevInfo.set({ otp: res.devVerificationToken });
        }
      },
      error: err => {
        this.verifying.set(false);
        this.errorMsg.set(err?.error?.detail || 'Could not send mobile OTP.');
      }
    });
  }

  confirmMobileOtp(slot: 1 | 2): void {
    if (!this.otpCode.trim()) {
      this.errorMsg.set('Enter the 6-digit OTP sent to your mobile.');
      return;
    }

    this.verifying.set(true);
    this.statusMsg.set(null);
    this.errorMsg.set(null);

    this.myProfileService.confirmMobileOtp(slot, this.otpCode.trim()).subscribe({
      next: res => {
        this.verifying.set(false);
        this.otpSlot.set(null);
        this.otpCode = '';
        this.verifyDevInfo.set(null);
        this.statusMsg.set(res.message);
        this.myProfileService.getMyProfile().subscribe(p => this.profile.set(p));
      },
      error: err => {
        this.verifying.set(false);
        this.errorMsg.set(err?.error?.detail || 'OTP verification failed.');
      }
    });
  }
}
