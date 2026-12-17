import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { InteractionService } from '../../core/services/interaction.service';
import { InteractionProfileItem, ProfileRequestItem } from '../../core/models/interaction.models';
import { ProfileDetail } from '../../core/models/profile.models';
import { ProfileCardComponent } from '../../shared/components/profile-card/profile-card.component';

type MatchesTab = 'shortlist' | 'received' | 'sent' | 'viewed' | 'requests' | 'compare';

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [CommonModule, RouterLink, ProfileCardComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-serif text-3xl font-bold text-slate-900">Matches &amp; Activity</h1>
          <p class="mt-1 text-sm text-slate-500">Manage shortlisted profiles, interests, viewed history, and side-by-side comparison.</p>
        </div>

        @if (compareIds().length >= 2) {
          <button type="button" (click)="openCompare()"
                  class="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-brand-700">
            Compare Selected ({{ compareIds().length }})
          </button>
        }
      </div>

      <!-- Tabs -->
      <div class="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button type="button" (click)="switchTab('shortlist')" class="tab" [class.tab-active]="tab() === 'shortlist'">Shortlisted</button>
        <button type="button" (click)="switchTab('received')" class="tab" [class.tab-active]="tab() === 'received'">Interests Received</button>
        <button type="button" (click)="switchTab('sent')" class="tab" [class.tab-active]="tab() === 'sent'">Interests Sent</button>
        <button type="button" (click)="switchTab('viewed')" class="tab" [class.tab-active]="tab() === 'viewed'">Viewed Profiles</button>
        <button type="button" (click)="switchTab('requests')" class="tab" [class.tab-active]="tab() === 'requests'">Requests</button>
        <button type="button" (click)="switchTab('compare')" class="tab" [class.tab-active]="tab() === 'compare'">Compare ({{ compareIds().length }})</button>
      </div>

      @if (message()) {
        <div class="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {{ message() }}
        </div>
      }

      @if (loading()) {
        <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading...
        </div>
      } @else {
        @if (tab() === 'shortlist') {
          <div class="grid gap-5 md:grid-cols-2">
            @for (item of items(); track item.profile.id) {
              <div class="space-y-2">
                <app-profile-card [profile]="item.profile" />
                <div class="flex items-center justify-between px-2 text-xs">
                  <label class="flex items-center gap-2 font-semibold text-slate-600">
                    <input type="checkbox"
                           [checked]="compareIds().includes(item.profile.id)"
                           (change)="toggleCompare(item.profile.id)"
                           class="rounded text-brand-600" />
                    Select to compare
                  </label>
                  <button type="button" (click)="removeShortlist(item.profile.id)"
                          class="font-semibold text-red-600 hover:underline">
                    Remove
                  </button>
                </div>
              </div>
            } @empty {
              <div class="col-span-2 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                No shortlisted profiles yet. <a routerLink="/search" class="font-semibold text-brand-600 hover:underline">Browse profiles</a>
              </div>
            }
          </div>
        }

        @if (tab() === 'received' || tab() === 'sent') {
          <div class="grid gap-5 md:grid-cols-2">
            @for (item of items(); track item.profile.id) {
              <div class="space-y-2">
                <app-profile-card [profile]="item.profile" />
                <div class="flex items-center justify-between px-2 text-xs">
                  <span class="font-semibold"
                        [class.text-emerald-700]="item.replyStatus === 1"
                        [class.text-red-600]="item.replyStatus === 2"
                        [class.text-amber-700]="!item.replyStatus || item.replyStatus === 0">
                    Status: {{ replyLabel(item.replyStatus) }} &middot; {{ item.interactionDate | date:'mediumDate' }}
                  </span>
                  @if (tab() === 'received' && (!item.replyStatus || item.replyStatus === 0)) {
                    <div class="flex gap-2">
                      <button type="button" (click)="respond(item.profile.id, 'accept')"
                              class="rounded bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-700">
                        Accept
                      </button>
                      <button type="button" (click)="respond(item.profile.id, 'decline')"
                              class="rounded border border-red-200 px-3 py-1 font-bold text-red-600 hover:bg-red-50">
                        Decline
                      </button>
                    </div>
                  }
                </div>
              </div>
            } @empty {
              <div class="col-span-2 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                No interests in this list yet.
              </div>
            }
          </div>
        }

        @if (tab() === 'viewed') {
          <div class="grid gap-5 md:grid-cols-2">
            @for (item of items(); track item.profile.id) {
              <div class="space-y-1">
                <app-profile-card [profile]="item.profile" />
                <p class="px-2 text-right text-[11px] text-slate-500">Viewed {{ item.interactionDate | date:'medium' }}</p>
              </div>
            } @empty {
              <div class="col-span-2 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                No viewed profiles recorded yet.
              </div>
            }
          </div>
        }

        @if (tab() === 'requests') {
          <div class="grid gap-6 md:grid-cols-2">
            <div class="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">Requests Received</h2>
              <ul class="mt-4 space-y-3 text-sm">
                @for (r of receivedRequests(); track r.sno) {
                  <li class="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <a [routerLink]="['/profiles', r.otherProfileId]" class="font-bold text-brand-700 hover:underline">{{ r.otherProfileId }}</a>
                      <span class="text-slate-600"> ({{ r.otherName }}) requested {{ r.requestLabel }}</span>
                    </div>
                    <span class="text-xs text-slate-400">{{ r.createdAt | date:'shortDate' }}</span>
                  </li>
                } @empty {
                  <li class="text-slate-500">No requests received.</li>
                }
              </ul>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">Requests Sent</h2>
              <ul class="mt-4 space-y-3 text-sm">
                @for (r of sentRequests(); track r.sno) {
                  <li class="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <a [routerLink]="['/profiles', r.otherProfileId]" class="font-bold text-brand-700 hover:underline">{{ r.otherProfileId }}</a>
                      <span class="text-slate-600"> ({{ r.otherName }}) &middot; {{ r.requestLabel }}</span>
                    </div>
                    <span class="text-xs text-slate-400">{{ r.createdAt | date:'shortDate' }}</span>
                  </li>
                } @empty {
                  <li class="text-slate-500">No requests sent.</li>
                }
              </ul>
            </div>
          </div>
        }

        @if (tab() === 'compare') {
          @if (compared().length < 2) {
            <div class="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Select 2 to 4 profiles from your Shortlisted tab to compare them side by side.
            </div>
          } @else {
            <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table class="w-full text-left text-xs">
                <thead class="bg-brand-50 text-brand-800">
                  <tr>
                    <th class="p-3 font-bold">Attribute</th>
                    @for (c of compared(); track c.id) {
                      <th class="p-3 font-bold">
                        <a [routerLink]="['/profiles', c.id]" class="hover:underline">{{ c.surName }} {{ c.name }} ({{ c.id }})</a>
                      </th>
                    }
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr><td class="p-3 font-semibold text-slate-500">Age / DOB</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.ageYears }} yrs ({{ c.dob }})</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Height</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.height }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Marital Status</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.maritalStatus }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Caste / Gothram</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.caste }} &middot; {{ c.gothram }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Star / Rasi</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.star }} {{ c.padam }} &middot; {{ c.rasi }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Education</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.qualificationDetail || c.qualification }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Occupation</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.occupationDetail || c.occupation }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Income</td>@for (c of compared(); track c.id) {<td class="p-3">Rs. {{ c.income | number }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Native / City</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.nativeDistrict }} &middot; {{ c.city }}</td>}</tr>
                  <tr><td class="p-3 font-semibold text-slate-500">Property (Cr)</td>@for (c of compared(); track c.id) {<td class="p-3">{{ c.propertyValue }}</td>}</tr>
                </tbody>
              </table>
            </div>
          }
        }
      }
    </div>
  `,
  styles: [`
    .tab { @apply rounded-xl px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100; }
    .tab-active { @apply bg-brand-600 text-white hover:bg-brand-700; }
  `]
})
export class MatchesComponent implements OnInit {
  private readonly interactionService = inject(InteractionService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly tab = signal<MatchesTab>('shortlist');
  readonly loading = signal(true);
  readonly message = signal<string | null>(null);
  readonly items = signal<InteractionProfileItem[]>([]);
  readonly sentRequests = signal<ProfileRequestItem[]>([]);
  readonly receivedRequests = signal<ProfileRequestItem[]>([]);
  readonly compareIds = signal<string[]>([]);
  readonly compared = signal<ProfileDetail[]>([]);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.loadTab('shortlist');
  }

  switchTab(next: MatchesTab): void {
    this.tab.set(next);
    this.message.set(null);
    this.loadTab(next);
  }

  toggleCompare(id: string): void {
    const curr = this.compareIds();
    if (curr.includes(id)) {
      this.compareIds.set(curr.filter(x => x !== id));
    } else if (curr.length < 4) {
      this.compareIds.set([...curr, id]);
    }
  }

  openCompare(): void {
    this.switchTab('compare');
  }

  removeShortlist(id: string): void {
    this.interactionService.removeShortlist(id).subscribe(res => {
      this.message.set(res.message);
      this.items.update(list => list.filter(x => x.profile.id !== id));
      this.compareIds.update(ids => ids.filter(x => x !== id));
    });
  }

  respond(id: string, action: 'accept' | 'decline'): void {
    this.interactionService.respondInterest(id, action).subscribe(res => {
      this.message.set(res.message);
      this.loadTab('received');
    });
  }

  replyLabel(reply?: number | null): string {
    if (reply === 1) return 'Accepted';
    if (reply === 2) return 'Declined';
    return 'Pending';
  }

  private loadTab(tab: MatchesTab): void {
    this.loading.set(true);
    if (tab === 'shortlist') {
      this.interactionService.getShortlist().subscribe(res => {
        this.items.set(res);
        this.loading.set(false);
      });
    } else if (tab === 'received' || tab === 'sent') {
      this.interactionService.getInterests(tab).subscribe(res => {
        this.items.set(res);
        this.loading.set(false);
      });
    } else if (tab === 'viewed') {
      this.interactionService.getViewed().subscribe(res => {
        this.items.set(res);
        this.loading.set(false);
      });
    } else if (tab === 'requests') {
      this.interactionService.getRequests().subscribe(res => {
        this.sentRequests.set(res.sent);
        this.receivedRequests.set(res.received);
        this.loading.set(false);
      });
    } else if (tab === 'compare') {
      if (this.compareIds().length < 2) {
        this.compared.set([]);
        this.loading.set(false);
        return;
      }
      this.interactionService.compareProfiles(this.compareIds()).subscribe(res => {
        this.compared.set(res);
        this.loading.set(false);
      });
    }
  }
}
