import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileSearchService } from '../../core/services/profile-search.service';
import { InteractionService } from '../../core/services/interaction.service';
import { SubscriptionService } from '../../core/services/subscription.service';
import { AuthService } from '../../core/services/auth.service';
import { ProfileDetail } from '../../core/models/profile.models';
import { ProfileInteractionStatus } from '../../core/models/interaction.models';
import { HoroscopeCompatibility, UnlockedContact } from '../../core/models/subscription.models';

@Component({
  selector: 'app-profile-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-6 flex items-center justify-between print:hidden">
        <a routerLink="/search" class="text-sm font-semibold text-brand-600 hover:underline">&larr; Back to Search</a>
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
        <div class="space-y-6">
          @if (actionMsg()) {
            <div class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {{ actionMsg() }}
            </div>
          }
          @if (actionErr()) {
            <div class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {{ actionErr() }}
            </div>
          }

          <!-- Header Card -->
          <div class="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm sm:p-8">
            <div class="grid gap-6 md:grid-cols-12">
              <div class="md:col-span-4">
                @if (p.isPhotoProtected) {
                  <div class="flex h-64 flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
                    <span class="text-sm font-bold text-amber-800">Photo Protected</span>
                    <span class="mt-1 text-xs text-amber-700">This member has locked their photos with a password.</span>
                  </div>
                } @else if (p.photoUrls.length > 0) {
                  <img [src]="mediaUrl(p.photoUrls[0])" [alt]="p.id"
                       class="h-64 w-full rounded-2xl object-cover shadow" />
                  @if (p.photoUrls.length > 1) {
                    <div class="mt-3 grid grid-cols-4 gap-2">
                      @for (url of p.photoUrls; track url) {
                        <img [src]="mediaUrl(url)" [alt]="p.id"
                             class="h-14 w-full rounded-lg border border-slate-200 object-cover" />
                      }
                    </div>
                  }
                } @else {
                  <div class="flex h-64 flex-col items-center justify-center rounded-2xl bg-brand-50">
                    <span class="font-serif text-4xl font-bold text-brand-700">
                      {{ (p.name || p.surName || 'JB').slice(0, 2).toUpperCase() }}
                    </span>
                    <span class="mt-2 text-xs text-slate-500">No photo uploaded</span>
                  </div>
                }
              </div>

              <div class="md:col-span-8">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700">{{ p.id }}</span>
                    @if (p.isVerified) {
                      <span class="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">Verified</span>
                    }
                  </div>
                </div>

                <h1 class="mt-3 font-serif text-3xl font-bold text-slate-900">
                  {{ p.surName }} {{ p.name }}
                </h1>

                <p class="mt-1 text-sm font-medium text-brand-700">
                  {{ p.gender === 'M' ? 'Groom' : 'Bride' }}
                  @if (p.ageYears) { <span> &middot; {{ p.ageYears }} Years</span> }
                  @if (p.height) { <span> &middot; {{ p.height }}</span> }
                  @if (p.maritalStatus) { <span> &middot; {{ p.maritalStatus }}</span> }
                </p>

                <dl class="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                  <div><dt class="dt">Religion / Caste</dt><dd class="dd">{{ p.religion }} &middot; {{ p.caste }} {{ p.subCaste }}</dd></div>
                  <div><dt class="dt">Gothram</dt><dd class="dd">{{ p.gothram || 'N/A' }}</dd></div>
                  <div><dt class="dt">Qualification</dt><dd class="dd">{{ p.qualificationDetail || p.qualification || 'N/A' }}</dd></div>
                  <div><dt class="dt">Occupation</dt><dd class="dd">{{ p.occupationDetail || p.occupation || 'N/A' }}</dd></div>
                  <div><dt class="dt">Income</dt><dd class="dd">{{ p.income > 0 ? ('Rs. ' + (p.income | number)) : 'N/A' }}</dd></div>
                  <div><dt class="dt">Native Place</dt><dd class="dd">{{ p.nativeDistrict || 'N/A' }} ({{ p.region || 'N/A' }})</dd></div>
                </dl>

                  @if (showForwardBox()) {
                    <div class="mb-4 rounded-xl border border-brand-200 bg-brand-50/50 p-4 print:hidden">
                      <p class="text-xs font-bold text-brand-800">Forward {{ p.id }} via Email</p>
                      <div class="mt-2 grid gap-2 sm:grid-cols-2">
                        <input type="text" [(ngModel)]="fwdSenderName" placeholder="Your Name *"
                               class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs" />
                        <input type="text" [(ngModel)]="fwdSenderPhone" placeholder="Your Phone *"
                               class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs" />
                        <input type="text" [(ngModel)]="fwdFriendName" placeholder="Recipient Name *"
                               class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs" />
                        <input type="email" [(ngModel)]="fwdFriendEmail" placeholder="Recipient Email *"
                               class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs" />
                        <input type="text" [(ngModel)]="fwdRelation" placeholder="Relation (e.g. Father, Uncle, Friend) *"
                               class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:col-span-2" />
                      </div>
                      <div class="mt-3 flex justify-end gap-2">
                        <button type="button" (click)="showForwardBox.set(false)"
                                class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
                          Cancel
                        </button>
                        <button type="button" (click)="submitForward(p.id)" [disabled]="forwarding()"
                                class="rounded-lg bg-brand-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60">
                          {{ forwarding() ? 'Sending...' : 'Send Email' }}
                        </button>
                      </div>
                    </div>
                  }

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
                    <div class="mt-4 rounded-xl border border-red-200 bg-red-50/50 p-4">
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
          <div class="grid gap-6 md:grid-cols-2">
            <div class="card">
              <h2 class="section-title">Personal & Birth Details</h2>
              <dl class="mt-4 space-y-2.5 text-sm">
                <div class="row-item"><dt class="dt">Date of Birth</dt><dd class="dd">{{ p.dob || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Birth Time</dt><dd class="dd">{{ p.birthTime || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Birth Place</dt><dd class="dd">{{ p.birthPlace || p.birthDistrict || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Star / Padam</dt><dd class="dd">{{ p.star || 'N/A' }} {{ p.padam ? ('Padam ' + p.padam) : '' }}</dd></div>
                <div class="row-item"><dt class="dt">Rasi</dt><dd class="dd">{{ p.rasi || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Complexion / Body</dt><dd class="dd">{{ p.complexion || 'N/A' }} &middot; {{ p.bodyType || 'N/A' }}</dd></div>
                <div class="row-item"><dt class="dt">Physical Status</dt><dd class="dd">{{ p.physicalStatusLabel }}</dd></div>
              </dl>
            </div>

            <div class="card">
              <h2 class="section-title">Family & Property</h2>
              <dl class="mt-4 space-y-2.5 text-sm">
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
            <div class="card space-y-4">
              @if (p.aboutYourself) {
                <div>
                  <h3 class="section-title">About</h3>
                  <p class="mt-1 text-sm text-slate-700">{{ p.aboutYourself }}</p>
                </div>
              }
              @if (p.requirements) {
                <div>
                  <h3 class="section-title">Partner Requirements</h3>
                  <p class="mt-1 text-sm text-slate-700">{{ p.requirements }}</p>
                </div>
              }
              @if (p.familyDetails) {
                <div>
                  <h3 class="section-title">Family Background</h3>
                  <p class="mt-1 text-sm text-slate-700">{{ p.familyDetails }}</p>
                </div>
              }
            </div>
          }
        </div>
        }
      }
    </div>
  `,
  styles: [`
    .card { @apply rounded-2xl border border-slate-200 bg-white p-6 shadow-sm; }
    .section-title { @apply text-sm font-bold uppercase tracking-wider text-brand-700; }
    .row-item { @apply flex justify-between gap-4 border-b border-slate-100 pb-1.5; }
    .dt { @apply text-xs font-medium text-slate-500; }
    .dd { @apply font-semibold text-slate-800 text-right; }
  `]
})
export class ProfileDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly searchService = inject(ProfileSearchService);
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

  printProfile(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.print();
    }
  }

  toggleForwardBox(): void {
    const me = this.auth.member();
    if (me && !this.fwdSenderName) {
      this.fwdSenderName = `${me.surName} ${me.name}`.trim();
    }
    this.showForwardBox.set(!this.showForwardBox());
  }

  submitForward(id: string): void {
    this.clearAlerts();
    if (!this.fwdSenderName.trim() || !this.fwdSenderPhone.trim() || !this.fwdFriendName.trim() || !this.fwdFriendEmail.trim() || !this.fwdRelation.trim()) {
      this.actionErr.set('Please complete all fields to forward this profile.');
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
        this.showForwardBox.set(false);
        this.actionMsg.set(res.message);
      },
      error: err => {
        this.forwarding.set(false);
        this.actionErr.set(err?.error?.detail || 'Could not forward profile.');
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

  private clearAlerts(): void {
    this.actionMsg.set(null);
    this.actionErr.set(null);
  }
}
