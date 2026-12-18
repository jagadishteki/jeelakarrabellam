import { Component, ElementRef, HostListener, OnInit, ViewChild, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProfileSearchService } from '../../core/services/profile-search.service';
import { PhotoGalleryService } from '../../core/services/photo-gallery.service';
import { InteractionService } from '../../core/services/interaction.service';
import { SubscriptionService } from '../../core/services/subscription.service';
import { AuthService } from '../../core/services/auth.service';
import { ProfileDetail } from '../../core/models/profile.models';
import { ProfileInteractionStatus } from '../../core/models/interaction.models';
import { HoroscopeCompatibility, UnlockedContact } from '../../core/models/subscription.models';

@Component({
  selector: 'app-profile-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="print-shell mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 print:max-w-none print:p-0">
      <div class="mb-6 flex items-center justify-end print:hidden">
        <div class="flex items-center gap-2">
          @if (profile(); as p) {
            <button type="button" (click)="toggleForwardBox()"
                    class="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100">
              Forward Profile
            </button>
          }
          <button type="button" (click)="printProfile()"
                  class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Print Profile
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading profile details...
        </div>
      } @else if (errorMessage()) {
        <div class="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm font-semibold text-red-700">
          {{ errorMessage() }}
        </div>
      } @else {
        @if (profile(); as p) {
        <div #printSheet class="print-sheet space-y-6">
          <!-- Print-only Brand Header -->
          <div class="print-brand-header hidden items-center justify-between border-b-2 border-brand-700 pb-2 print:flex">
            <div>
              <h2 class="font-serif text-xl font-bold text-brand-700">Jeelakarrabellam Matrimony</h2>
              <p class="text-[10px] text-slate-500">Trusted Telugu Matrimony &middot; Profile Biodata</p>
            </div>
            <div class="text-right">
              <span class="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-700">{{ p.id }}</span>
            </div>
          </div>

          @if (actionMsg()) {
            <div class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 print:hidden">
              {{ actionMsg() }}
            </div>
          }
          @if (actionErr()) {
            <div class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 print:hidden">
              {{ actionErr() }}
            </div>
          }

          <!-- Header Card -->
          <div class="print-header-card rounded-2xl border border-brand-100 bg-white p-6 shadow-sm sm:p-8">
            <div class="print-header-grid grid gap-6 md:grid-cols-12">
              <div class="print-photo-col md:col-span-4">
                @if (p.isPhotoProtected) {
                  <div class="print-main-photo flex h-64 flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
                    <span class="text-sm font-bold text-amber-800">Photo Protected</span>
                    <span class="mt-1 text-xs text-amber-700">This member has locked their photos with a password.</span>
                  </div>
                } @else if (displayPhotos(p).length > 0) {
                  <button
                    type="button"
                    (click)="openPhotoGallery(p, selectedPhotoIndex())"
                    title="Click to enlarge photos"
                    class="group relative block w-full cursor-pointer overflow-hidden rounded-2xl shadow focus:outline-none focus:ring-2 focus:ring-brand-500 print:rounded-xl print:shadow-none"
                  >
                    <img [src]="mediaUrl(displayPhotos(p)[selectedPhotoIndex()] || displayPhotos(p)[0])" [alt]="p.id"
                         class="print-main-photo h-64 w-full object-cover object-top transition duration-200 group-hover:scale-[1.03]" />
                    <span class="absolute bottom-2 right-2 rounded-lg bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white print:hidden">
                      Click to view ({{ displayPhotos(p).length }})
                    </span>
                  </button>
                  @if (displayPhotos(p).length > 1) {
                    <div class="mt-3 grid grid-cols-4 gap-2 print:hidden">
                      @for (url of displayPhotos(p); track url; let idx = $index) {
                        <button
                          type="button"
                          (click)="selectAndOpenPhoto(p, idx)"
                          [attr.aria-label]="'View photo ' + (idx + 1)"
                          class="overflow-hidden rounded-lg border-2 transition focus:outline-none"
                          [class.border-brand-600]="idx === selectedPhotoIndex()"
                          [class.border-slate-200]="idx !== selectedPhotoIndex()"
                        >
                          <img [src]="mediaUrl(url)" [alt]="p.id"
                               class="h-14 w-full object-cover object-top hover:opacity-90" />
                        </button>
                      }
                    </div>
                  }
                } @else {
                  <div class="print-main-photo flex h-64 flex-col items-center justify-center rounded-2xl bg-brand-50">
                    <span class="font-serif text-4xl font-bold text-brand-700">
                      {{ (p.name || p.surName || 'JB').slice(0, 2).toUpperCase() }}
                    </span>
                    <span class="mt-2 text-xs text-slate-500">No photo uploaded</span>
                  </div>
                }
              </div>

              <div class="print-summary-col md:col-span-8">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700">{{ p.id }}</span>
                    @if (p.isVerified) {
                      <span class="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">Verified</span>
                    }
                  </div>
                </div>

                <h1 class="print-name mt-3 font-serif text-3xl font-bold text-slate-900">
                  {{ p.surName }} {{ p.name }}
                </h1>

                <p class="print-subtitle mt-1 text-sm font-medium text-brand-700">
                  {{ p.gender === 'M' ? 'Groom' : 'Bride' }}
                  @if (p.ageYears) { <span> &middot; {{ p.ageYears }} Years</span> }
                  @if (p.height) { <span> &middot; {{ p.height }}</span> }
                  @if (p.maritalStatus) { <span> &middot; {{ p.maritalStatus }}</span> }
                </p>

                <dl class="print-summary-grid mt-5 grid gap-x-8 gap-y-2.5 text-sm sm:grid-cols-2">
                  <div class="row-item"><dt class="dt shrink-0">Religion / Caste</dt><dd class="dd">{{ p.religion }} &middot; {{ p.caste }} {{ p.subCaste }}</dd></div>
                  <div class="row-item"><dt class="dt shrink-0">Gothram</dt><dd class="dd">{{ p.gothram || 'N/A' }}</dd></div>
                  <div class="row-item"><dt class="dt shrink-0">Qualification</dt><dd class="dd">{{ p.qualificationDetail || p.qualification || 'N/A' }}</dd></div>
                  <div class="row-item"><dt class="dt shrink-0">Occupation</dt><dd class="dd">{{ p.occupationDetail || p.occupation || 'N/A' }}</dd></div>
                  <div class="row-item"><dt class="dt shrink-0">Income</dt><dd class="dd">{{ p.income > 0 ? ('Rs. ' + (p.income | number)) : 'N/A' }}</dd></div>
                  <div class="row-item"><dt class="dt shrink-0">Native Place</dt><dd class="dd">{{ p.nativeDistrict || 'N/A' }} ({{ p.region || 'N/A' }})</dd></div>
                </dl>

                @if (canInteract(p.id)) {
                  <div class="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4 print:hidden">
                    @if (status()?.isShortlisted) {
                      <button type="button" (click)="toggleShortlist(p.id)"
                              class="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100">
                        Shortlisted &#10003;
                      </button>
                    } @else {
                      <button type="button" (click)="toggleShortlist(p.id)"
                              class="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                        + Shortlist
                      </button>
                    }

                    @if (status()?.interestStatus === 'none') {
                      <button type="button" (click)="sendInterest(p.id)"
                              class="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-brand-700">
                        Express Interest
                      </button>
                    } @else if (status()?.interestStatus === 'sent') {
                      <span class="rounded-xl bg-brand-50 px-4 py-2 text-xs font-bold text-brand-700">
                        Interest Sent
                      </span>
                    } @else if (status()?.interestStatus === 'received') {
                      <button type="button" (click)="respondInterest(p.id, 'accept')"
                              class="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700">
                        Accept Interest
                      </button>
                      <button type="button" (click)="respondInterest(p.id, 'decline')"
                              class="rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-50">
                        Decline
                      </button>
                    } @else if (status()?.interestStatus === 'accepted') {
                      <span class="rounded-xl bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-800">
                        Interest Accepted
                      </span>
                    } @else if (status()?.interestStatus === 'declined') {
                      <span class="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600">
                        Interest Declined
                      </span>
                    }

                    <div class="flex items-center gap-1.5">
                      <select [(ngModel)]="selectedRequestType"
                              class="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs">
                        <option [ngValue]="1">Request Photo</option>
                        <option [ngValue]="2">Request Horoscope</option>
                        <option [ngValue]="3">Request Occupation</option>
                        <option [ngValue]="4">Request Family</option>
                        <option [ngValue]="5">Request Property</option>
                      </select>
                      <button type="button" (click)="sendDetailRequest(p.id)"
                              class="rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100">
                        Send
                      </button>
                    </div>

                    <button type="button" (click)="unlockContact(p.id)" [disabled]="unlockingContact()"
                            class="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-60">
                      {{ unlockingContact() ? 'Checking Quota...' : 'View Contact Details' }}
                    </button>

                    <button type="button" (click)="showReportBox.set(!showReportBox())"
                            class="ml-auto text-xs font-semibold text-red-600 hover:underline">
                      Report Profile
                    </button>
                  </div>

                  @if (compatibility(); as comp) {
                    <div class="mt-3 rounded-xl px-4 py-2.5 text-xs font-semibold"
                         [class.bg-emerald-50]="comp.isCompatible" [class.text-emerald-800]="comp.isCompatible"
                         [class.bg-slate-100]="!comp.isCompatible" [class.text-slate-700]="!comp.isCompatible">
                      Horoscope Compatibility: {{ comp.message }}
                      @if (comp.brideStarPadam && comp.groomStarPadam) {
                        <span class="ml-1 opacity-75">(Bride {{ comp.brideStarPadam }} / Groom {{ comp.groomStarPadam }})</span>
                      }
                    </div>
                  }

                  @if (unlockedContact(); as c) {
                    <div class="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
                      <div class="flex items-center justify-between">
                        <h3 class="font-bold text-emerald-900">Contact Details Unlocked</h3>
                        <span class="font-semibold text-emerald-700">Remaining Quota: {{ c.remainingQuota }}</span>
                      </div>
                      <dl class="mt-2 grid gap-2 sm:grid-cols-2">
                        <div><dt class="text-slate-500">Primary Cell</dt><dd class="font-bold text-slate-900">+91 {{ c.cell1 || '-' }} ({{ c.cell1Verified ? 'Verified' : 'Unverified' }})</dd></div>
                        @if (c.cell2) {
                          <div><dt class="text-slate-500">Alternate Cell</dt><dd class="font-bold text-slate-900">+91 {{ c.cell2 }} ({{ c.cell2Verified ? 'Verified' : 'Unverified' }})</dd></div>
                        }
                        @if (c.phone1 || c.phone2) {
                          <div><dt class="text-slate-500">Landline</dt><dd class="font-bold text-slate-900">{{ c.phone1 }} {{ c.phone2 }}</dd></div>
                        }
                        <div><dt class="text-slate-500">Email 1</dt><dd class="font-bold text-slate-900">{{ c.email1 || '-' }}</dd></div>
                        @if (c.email2) {
                          <div><dt class="text-slate-500">Email 2</dt><dd class="font-bold text-slate-900">{{ c.email2 }}</dd></div>
                        }
                        @if (c.address) {
                          <div class="sm:col-span-2"><dt class="text-slate-500">Address</dt><dd class="font-semibold text-slate-800">{{ c.address }}</dd></div>
                        }
                      </dl>
                    </div>
                  }

                  @if (showReportBox()) {
                    <div class="mt-4 rounded-xl border border-red-200 bg-red-50/50 p-4 print:hidden">
                      <p class="text-xs font-bold text-red-800">Report {{ p.id }}</p>
                      <div class="mt-2 flex flex-wrap gap-2">
                        <select [(ngModel)]="reportType" class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs">
                          <option value="Married">Already Married</option>
                          <option value="Wrong Details">Wrong Details</option>
                          <option value="Misuse">Fake / Misuse</option>
                        </select>
                        <input type="text" [(ngModel)]="reportRemark" placeholder="Optional details"
                               class="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs" />
                        <button type="button" (click)="submitReport(p.id)"
                                class="rounded-lg bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700">
                          Submit Report
                        </button>
                      </div>
                    </div>
                  }
                }
              </div>
            </div>
          </div>

          <!-- Personal & Birth -->
          <div class="print-two-col grid gap-6 md:grid-cols-2">
            <div class="card print-card">
              <h2 class="section-title">Personal & Birth Details</h2>
              <dl class="print-dl mt-4 space-y-2.5 text-sm">
                <div class="row-item"><dt class="dt">Date of Birth</dt><dd class="dd">{{ p.dob || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Birth Time</dt><dd class="dd">{{ p.birthTime || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Birth Place</dt><dd class="dd">{{ p.birthPlace || p.birthDistrict || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Star / Padam</dt><dd class="dd">{{ p.star || 'N/A' }} {{ p.padam ? ('Padam ' + p.padam) : '' }}</dd></div>
                <div class="row-item"><dt class="dt">Rasi</dt><dd class="dd">{{ p.rasi || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Complexion / Body</dt><dd class="dd">{{ p.complexion || 'N/A' }} &middot; {{ p.bodyType || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Physical Status</dt><dd class="dd">{{ p.physicalStatusLabel }}</dd></div>
              </dl>
            </div>

            <div class="card print-card">
              <h2 class="section-title">Family & Property</h2>
              <dl class="print-dl mt-4 space-y-2.5 text-sm">
                <div class="row-item"><dt class="dt">Father</dt><dd class="dd">{{ p.fatherName || 'N/A' }} ({{ p.fatherOccupation || '-' }})</dd></div>
                <div class="row-item"><dt class="dt">Mother</dt><dd class="dd">{{ p.motherName || 'N/A' }} ({{ p.motherOccupation || '-' }})</dd></div>
                <div class="row-item"><dt class="dt">Brothers</dt><dd class="dd">{{ p.brothersCount }} (Married: {{ p.brothersMarriedCount }})</dd></div>
                <div class="row-item"><dt class="dt">Sisters</dt><dd class="dd">{{ p.sistersCount }} (Married: {{ p.sistersMarriedCount }})</dd></div>
                <div class="row-item"><dt class="dt">Residence</dt><dd class="dd">{{ p.city }}, {{ p.district }}, {{ p.state }}, {{ p.country }}</dd></div>
                <div class="row-item"><dt class="dt">Property Value</dt><dd class="dd">{{ formatProperty(p.propertyValue) }}</dd></div>
                @if (p.properties) {
                  <div class="row-item"><dt class="dt">Property Details</dt><dd class="dd">{{ p.properties }}</dd></div>
                }
              </dl>
            </div>
          </div>

          @if (p.aboutYourself || p.requirements || p.familyDetails) {
            <div class="card print-card print-about-card space-y-4">
              @if (p.aboutYourself) {
                <div>
                  <h3 class="section-title">About</h3>
                  <p class="print-body-text mt-1 text-sm text-slate-700">{{ p.aboutYourself }}</p>
                </div>
              }
              @if (p.requirements) {
                <div>
                  <h3 class="section-title">Partner Requirements</h3>
                  <p class="print-body-text mt-1 text-sm text-slate-700">{{ p.requirements }}</p>
                </div>
              }
              @if (p.familyDetails) {
                <div>
                  <h3 class="section-title">Family Background</h3>
                  <p class="print-body-text mt-1 text-sm text-slate-700">{{ p.familyDetails }}</p>
                </div>
              }
            </div>
          }
        </div>

        <!-- Forward Profile Modal -->
        @if (showForwardBox()) {
          <div
            class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm print:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="forward-profile-title"
            (click)="closeForwardBox()"
          >
            <div
              class="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
              (click)="$event.stopPropagation()"
            >
              <div class="flex items-center justify-between border-b border-slate-100 bg-brand-50/60 px-6 py-4">
                <div>
                  <h2 id="forward-profile-title" class="font-serif text-lg font-bold text-brand-800">
                    Forward Profile via Email
                  </h2>
                  <p class="text-xs text-slate-600">
                    {{ p.id }} &middot; {{ p.surName }} {{ p.name }}
                  </p>
                </div>
                <button
                  type="button"
                  (click)="closeForwardBox()"
                  aria-label="Close forward profile popup"
                  class="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold text-slate-500 transition hover:bg-white hover:text-slate-800"
                >
                  &times;
                </button>
              </div>

              <form (ngSubmit)="submitForward(p.id)" class="space-y-4 p-6">
                @if (forwardErr()) {
                  <div class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {{ forwardErr() }}
                  </div>
                }

                <div class="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label class="mb-1 block text-xs font-semibold text-slate-700">Your Name *</label>
                    <input type="text" name="fwdSenderName" [(ngModel)]="fwdSenderName" placeholder="Your Name"
                           class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
                  </div>
                  <div>
                    <label class="mb-1 block text-xs font-semibold text-slate-700">Your Phone *</label>
                    <input type="text" name="fwdSenderPhone" [(ngModel)]="fwdSenderPhone" placeholder="Your Phone"
                           class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
                  </div>
                  <div>
                    <label class="mb-1 block text-xs font-semibold text-slate-700">Recipient Name *</label>
                    <input type="text" name="fwdFriendName" [(ngModel)]="fwdFriendName" placeholder="Recipient Name"
                           class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
                  </div>
                  <div>
                    <label class="mb-1 block text-xs font-semibold text-slate-700">Recipient Email *</label>
                    <input type="email" name="fwdFriendEmail" [(ngModel)]="fwdFriendEmail" placeholder="Recipient Email"
                           class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="mb-1 block text-xs font-semibold text-slate-700">Relation *</label>
                    <input type="text" name="fwdRelation" [(ngModel)]="fwdRelation" placeholder="e.g. Father, Uncle, Friend"
                           class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
                  </div>
                </div>

                <div class="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    (click)="closeForwardBox()"
                    class="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    [disabled]="forwarding()"
                    class="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white shadow hover:bg-brand-700 disabled:opacity-60"
                  >
                    {{ forwarding() ? 'Sending...' : 'Send Email' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        }
        }
      }
    </div>
  `,
  styles: [`
    .card { @apply rounded-2xl border border-slate-200 bg-white p-6 shadow-sm; }
    .section-title { @apply text-sm font-bold uppercase tracking-wider text-brand-700; }
    .row-item { @apply flex items-center justify-between gap-4 border-b border-slate-100 pb-1.5; }
    .dt { @apply text-xs font-medium text-slate-500; }
    .dd { @apply font-semibold text-slate-800 text-right; }

    /* Shared compact print layout used both during measurement and actual @media print */
    .print-sheet.print-measuring {
      width: 730px;
      position: fixed;
      left: -9999px;
      top: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .print-sheet.print-measuring > * {
      margin-top: 0 !important;
      box-shadow: none !important;
    }

    .print-sheet.print-measuring .print-brand-header {
      display: flex !important;
    }

    .print-sheet.print-measuring .print\\:hidden {
      display: none !important;
    }

    .print-sheet.print-measuring .print-header-card {
      padding: 12px 14px;
      border-radius: 5px;
      box-shadow: none;
    }

    .print-sheet.print-measuring .print-header-grid {
      display: grid;
      grid-template-columns: 145px 1fr;
      gap: 14px;
      align-items: start;
    }

    .print-sheet.print-measuring .print-photo-col,
    .print-sheet.print-measuring .print-summary-col {
      grid-column: auto;
    }

    .print-sheet.print-measuring .print-main-photo {
      height: 175px;
    }

    .print-sheet.print-measuring .print-name {
      margin-top: 4px;
      font-size: 20px;
      line-height: 1.2;
    }

    .print-sheet.print-measuring .print-subtitle {
      font-size: 12px;
    }

    .print-sheet.print-measuring .print-summary-grid {
      margin-top: 8px;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px 16px;
      font-size: 11px;
    }

    .print-sheet.print-measuring .print-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .print-sheet.print-measuring .print-card {
      padding: 10px 12px;
      border-radius: 5px;
      box-shadow: none;
    }

    .print-sheet.print-measuring .print-dl {
      margin-top: 6px;
      font-size: 11px;
    }

    .print-sheet.print-measuring .print-dl > .row-item + .row-item {
      margin-top: 4px;
    }

    .print-sheet.print-measuring .row-item {
      padding-bottom: 3px;
      gap: 8px;
    }

    .print-sheet.print-measuring .section-title {
      font-size: 11px;
    }

    .print-sheet.print-measuring .dt {
      font-size: 10.5px;
    }

    .print-sheet.print-measuring .dd {
      font-size: 11px;
    }

    .print-sheet.print-measuring .print-about-card {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .print-sheet.print-measuring .print-about-card > * {
      margin-top: 0;
    }

    .print-sheet.print-measuring .print-body-text {
      margin-top: 2px;
      font-size: 11px;
      line-height: 1.35;
    }

    @media print {
      .print-sheet {
        zoom: var(--print-scale, 1);
        display: flex !important;
        flex-direction: column !important;
        gap: 10px !important;
        break-inside: avoid;
        page-break-inside: avoid;
      }

      .print-sheet > * {
        margin-top: 0 !important;
      }

      .print-header-card {
        padding: 12px 14px !important;
        border-radius: 5px !important;
        box-shadow: none !important;
        break-inside: avoid;
      }

      .print-header-grid {
        display: grid !important;
        grid-template-columns: 145px 1fr !important;
        gap: 14px !important;
        align-items: start !important;
      }

      .print-photo-col,
      .print-summary-col {
        grid-column: auto !important;
      }

      .print-main-photo {
        height: 175px !important;
      }

      .print-name {
        margin-top: 4px !important;
        font-size: 20px !important;
        line-height: 1.2 !important;
      }

      .print-subtitle {
        font-size: 12px !important;
      }

      .print-summary-grid {
        margin-top: 8px !important;
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 4px 16px !important;
        font-size: 11px !important;
      }

      .print-two-col {
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 10px !important;
      }

      .print-card {
        padding: 10px 12px !important;
        border-radius: 5px !important;
        box-shadow: none !important;
        break-inside: avoid;
      }

      .print-dl {
        margin-top: 6px !important;
        font-size: 11px !important;
      }

      .print-dl > .row-item + .row-item {
        margin-top: 4px !important;
      }

      .row-item {
        padding-bottom: 3px !important;
        gap: 8px !important;
      }

      .section-title {
        font-size: 11px !important;
      }

      .dt {
        font-size: 10.5px !important;
      }

      .dd {
        font-size: 11px !important;
      }

      .print-about-card {
        display: flex !important;
        flex-direction: column !important;
        gap: 8px !important;
      }

      .print-about-card > * {
        margin-top: 0 !important;
      }

      .print-body-text {
        margin-top: 2px !important;
        font-size: 11px !important;
        line-height: 1.35 !important;
      }
    }
  `]
})
export class ProfileDetailComponent implements OnInit {
  @ViewChild('printSheet') private printSheetRef?: ElementRef<HTMLElement>;

  private readonly route = inject(ActivatedRoute);
  private readonly searchService = inject(ProfileSearchService);
  private readonly photoGallery = inject(PhotoGalleryService);
  private readonly interactionService = inject(InteractionService);
  private readonly subscriptionService = inject(SubscriptionService);
  private readonly auth = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly loading = signal(true);
  readonly unlockingContact = signal(false);
  readonly profile = signal<ProfileDetail | null>(null);
  readonly status = signal<ProfileInteractionStatus | null>(null);
  readonly compatibility = signal<HoroscopeCompatibility | null>(null);
  readonly unlockedContact = signal<UnlockedContact | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly actionMsg = signal<string | null>(null);
  readonly actionErr = signal<string | null>(null);
  readonly showReportBox = signal(false);
  readonly showForwardBox = signal(false);
  readonly forwarding = signal(false);
  readonly forwardErr = signal<string | null>(null);
  readonly selectedPhotoIndex = signal(0);

  selectedRequestType = 1;
  reportType = 'Married';
  reportRemark = '';
  fwdSenderName = '';
  fwdSenderPhone = '';
  fwdFriendName = '';
  fwdFriendEmail = '';
  fwdRelation = 'Friend';

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.searchService.getById(id).subscribe({
      next: detail => {
        this.profile.set(detail);
        this.loading.set(false);
        if (this.canInteract(detail.id)) {
          this.loadStatus(detail.id);
        }
      },
      error: err => {
        this.errorMessage.set(err?.error?.detail || 'Profile could not be loaded.');
        this.loading.set(false);
      }
    });
  }

  canInteract(targetId: string): boolean {
    const me = this.auth.member();
    return !!me && me.id.toLowerCase() !== targetId.toLowerCase();
  }

  toggleShortlist(id: string): void {
    this.clearAlerts();
    if (this.status()?.isShortlisted) {
      this.interactionService.removeShortlist(id).subscribe({
        next: res => {
          this.actionMsg.set(res.message);
          this.loadStatus(id);
        },
        error: err => this.actionErr.set(err?.error?.detail || 'Could not update shortlist.')
      });
    } else {
      this.interactionService.addShortlist(id).subscribe({
        next: res => {
          this.actionMsg.set(res.message);
          this.loadStatus(id);
        },
        error: err => this.actionErr.set(err?.error?.detail || 'Could not shortlist.')
      });
    }
  }

  sendInterest(id: string): void {
    this.clearAlerts();
    this.interactionService.expressInterest(id).subscribe({
      next: res => {
        this.actionMsg.set(res.message);
        this.loadStatus(id);
      },
      error: err => this.actionErr.set(err?.error?.detail || 'Could not express interest.')
    });
  }

  respondInterest(id: string, action: 'accept' | 'decline'): void {
    this.clearAlerts();
    this.interactionService.respondInterest(id, action).subscribe({
      next: res => {
        this.actionMsg.set(res.message);
        this.loadStatus(id);
      },
      error: err => this.actionErr.set(err?.error?.detail || 'Action failed.')
    });
  }

  sendDetailRequest(id: string): void {
    this.clearAlerts();
    this.interactionService.sendRequest(id, Number(this.selectedRequestType)).subscribe({
      next: res => this.actionMsg.set(res.message),
      error: err => this.actionErr.set(err?.error?.detail || 'Could not send request.')
    });
  }

  submitReport(id: string): void {
    this.clearAlerts();
    this.interactionService.reportProfile(id, this.reportType, this.reportRemark).subscribe({
      next: res => {
        this.actionMsg.set(res.message);
        this.showReportBox.set(false);
        this.reportRemark = '';
      },
      error: err => this.actionErr.set(err?.error?.detail || 'Could not submit report.')
    });
  }

  mediaUrl(path: string): string {
    return this.searchService.resolveMediaUrl(path) ?? '';
  }

  formatProperty(val: number): string {
    if (!val || val <= 0) {
      return 'N/A';
    }
    if (val < 1) {
      return `${Math.round(val * 100)} Lakhs`;
    }
    return `${val} Crores`;
  }

  @HostListener('window:beforeprint')
  onBeforePrint(): void {
    this.applyPrintScale();
  }

  @HostListener('window:afterprint')
  onAfterPrint(): void {
    this.resetPrintScale();
  }

  printProfile(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.applyPrintScale();
    window.print();
  }

  private applyPrintScale(): void {
    const el = this.printSheetRef?.nativeElement;
    if (!el) {
      return;
    }
    el.style.removeProperty('--print-scale');
    el.classList.add('print-measuring');
    const measuredHeight = el.scrollHeight;
    el.classList.remove('print-measuring');

    // Fits comfortably inside 1 portrait page on both A4 (281mm usable) and Letter (263mm usable).
    const maxSinglePageHeightPx = 980;
    const scale = measuredHeight > maxSinglePageHeightPx
      ? Math.max(0.45, Number((maxSinglePageHeightPx / measuredHeight).toFixed(3)))
      : 1;
    el.style.setProperty('--print-scale', String(scale));
  }

  private resetPrintScale(): void {
    const el = this.printSheetRef?.nativeElement;
    if (el) {
      el.classList.remove('print-measuring');
      el.style.removeProperty('--print-scale');
    }
  }

  @HostListener('window:keydown.escape')
  onEscapeKey(): void {
    if (this.showForwardBox()) {
      this.closeForwardBox();
    }
  }

  toggleForwardBox(): void {
    if (this.showForwardBox()) {
      this.closeForwardBox();
      return;
    }
    const me = this.auth.member();
    if (me && !this.fwdSenderName) {
      this.fwdSenderName = `${me.surName} ${me.name}`.trim();
    }
    this.forwardErr.set(null);
    this.showForwardBox.set(true);
  }

  closeForwardBox(): void {
    this.showForwardBox.set(false);
    this.forwardErr.set(null);
  }

  submitForward(id: string): void {
    this.clearAlerts();
    this.forwardErr.set(null);
    if (!this.fwdSenderName.trim() || !this.fwdSenderPhone.trim() || !this.fwdFriendName.trim() || !this.fwdFriendEmail.trim() || !this.fwdRelation.trim()) {
      this.forwardErr.set('Please complete all fields to forward this profile.');
      return;
    }

    this.forwarding.set(true);
    this.searchService.forwardProfile(id, {
      senderName: this.fwdSenderName.trim(),
      senderPhone: this.fwdSenderPhone.trim(),
      friendName: this.fwdFriendName.trim(),
      friendEmail: this.fwdFriendEmail.trim(),
      relation: this.fwdRelation.trim()
    }).subscribe({
      next: res => {
        this.forwarding.set(false);
        this.closeForwardBox();
        this.actionMsg.set(res.message);
      },
      error: err => {
        this.forwarding.set(false);
        this.forwardErr.set(err?.error?.detail || 'Could not forward profile.');
      }
    });
  }

  private loadStatus(id: string): void {
    this.interactionService.getStatus(id).subscribe(st => this.status.set(st));
    this.subscriptionService.checkCompatibility(id).subscribe(c => this.compatibility.set(c));
  }

  unlockContact(id: string): void {
    this.clearAlerts();
    this.unlockingContact.set(true);
    this.subscriptionService.unlockContact(id).subscribe({
      next: contact => {
        this.unlockingContact.set(false);
        this.unlockedContact.set(contact);
      },
      error: err => {
        this.unlockingContact.set(false);
        this.actionErr.set(err?.error?.detail || 'Could not unlock contact details.');
      }
    });
  }

  displayPhotos(p: ProfileDetail): string[] {
    const urls = p.photoUrls ?? [];
    const fullSize = urls.filter(url => !/\/thumbnail[^/]*$/i.test(url));
    return fullSize.length > 0 ? fullSize : urls;
  }

  openPhotoGallery(p: ProfileDetail, index: number): void {
    const photos = this.displayPhotos(p);
    if (p.isPhotoProtected || photos.length === 0) {
      return;
    }
    this.photoGallery.open({
      profileId: p.id,
      profileName: `${p.surName} ${p.name}`.trim(),
      photoUrls: photos,
      initialIndex: index
    });
  }

  selectAndOpenPhoto(p: ProfileDetail, index: number): void {
    this.selectedPhotoIndex.set(index);
    this.openPhotoGallery(p, index);
  }

  private clearAlerts(): void {
    this.actionMsg.set(null);
    this.actionErr.set(null);
  }
}
