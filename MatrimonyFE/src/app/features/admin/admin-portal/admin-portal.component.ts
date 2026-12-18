import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';
import {
  BlocklistResponse,
  FeaturedSlot,
  PendingProfile,
  RecentSubscription,
  SuccessStory
} from '../../../core/models/admin.models';

type AdminTab = 'verify' | 'subscriptions' | 'blocklist' | 'featured' | 'stories';

@Component({
  selector: 'app-admin-portal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-serif text-3xl font-bold text-slate-900">Admin &amp; Maintenance Portal</h1>
          @if (admin.staff(); as s) {
            <p class="mt-1 text-xs text-slate-500">
              Logged in as <strong>{{ s.username }}</strong> &middot;
              Role: {{ s.isMaintenance ? 'Admin + Maintenance' : 'Consultant Admin' }}
            </p>
          }
        </div>
        <button type="button" (click)="admin.logout()"
                class="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
          Staff Logout
        </button>
      </div>

      <div class="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button type="button" (click)="switchTab('verify')" class="tab" [class.tab-active]="tab() === 'verify'">Verification Queue</button>
        @if (admin.staff()?.isMaintenance) {
          <button type="button" (click)="switchTab('subscriptions')" class="tab" [class.tab-active]="tab() === 'subscriptions'">Subscriptions</button>
          <button type="button" (click)="switchTab('blocklist')" class="tab" [class.tab-active]="tab() === 'blocklist'">Blocklist</button>
          <button type="button" (click)="switchTab('featured')" class="tab" [class.tab-active]="tab() === 'featured'">Featured Slots</button>
        }
        <button type="button" (click)="switchTab('stories')" class="tab" [class.tab-active]="tab() === 'stories'">Success Stories</button>
      </div>

      @if (msg()) {
        <div class="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{{ msg() }}</div>
      }
      @if (err()) {
        <div class="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{{ err() }}</div>
      }

      @if (tab() === 'verify') {
        <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-600">
              <tr>
                <th class="p-3">ID</th><th class="p-3">Name</th><th class="p-3">Gender</th>
                <th class="p-3">Mobile</th><th class="p-3">Photo</th><th class="p-3">Created</th><th class="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (p of pending(); track p.id) {
                <tr>
                  <td class="p-3 font-bold"><a [routerLink]="['/profiles', p.id]" target="_blank" rel="noopener noreferrer" class="text-brand-700 hover:underline">{{ p.id }}</a></td>
                  <td class="p-3">{{ p.surName }} {{ p.name }}</td>
                  <td class="p-3">{{ p.gender }}</td>
                  <td class="p-3">{{ p.cell1 }}</td>
                  <td class="p-3">{{ p.hasPhoto ? 'Yes' : 'No' }}</td>
                  <td class="p-3">{{ p.createdDate ? (p.createdDate | date:'shortDate') : '-' }}</td>
                  <td class="p-3 text-right space-x-2">
                    <button type="button" (click)="verify(p.id, true)" class="rounded bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-700">Approve</button>
                    <button type="button" (click)="verify(p.id, false)" class="rounded border border-red-200 px-3 py-1 font-bold text-red-600 hover:bg-red-50">Reject</button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="p-8 text-center text-slate-500">No profiles pending verification.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (tab() === 'subscriptions') {
        <div class="grid gap-6 lg:grid-cols-12">
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
            <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">Credit / Activate Profiles</h2>
            <div class="mt-4 space-y-3">
              <div>
                <label class="label">Profile IDs (comma-separated)</label>
                <textarea [(ngModel)]="subIdsInput" rows="3" placeholder="jb100576, jb100577" class="input"></textarea>
              </div>
              <div>
                <label class="label">No. of Profiles to Add</label>
                <input type="number" [(ngModel)]="subCountInput" min="1" class="input" />
              </div>
              <button type="button" (click)="activateSubs()"
                      class="w-full rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white hover:bg-brand-700">
                Activate / Credit Quota
              </button>
            </div>
          </div>

          <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-600">
                <tr><th class="p-3">ID</th><th class="p-3">Activated</th><th class="p-3">Expires</th><th class="p-3">Plan</th><th class="p-3">Viewed</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (s of recentSubs(); track s.profileId) {
                  <tr>
                    <td class="p-3 font-bold">{{ s.profileId }}</td>
                    <td class="p-3">{{ s.activationDate || '-' }}</td>
                    <td class="p-3">{{ s.expiryDate || '-' }}</td>
                    <td class="p-3">{{ s.plan }}</td>
                    <td class="p-3">{{ s.viewed }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      @if (tab() === 'blocklist') {
        <div class="grid gap-6 md:grid-cols-2">
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">Block / Unblock Phone or Email</h2>
            <div class="mt-4 space-y-3">
              <input type="text" [(ngModel)]="blockValue" placeholder="10-digit mobile or email" class="input" />
              <div class="flex gap-2">
                <button type="button" (click)="updateBlock(true)" class="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white">Block</button>
                <button type="button" (click)="updateBlock(false)" class="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700">Unblock</button>
              </div>
            </div>
          </div>
          @if (blocklist(); as bl) {
            <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-xs">
              <h3 class="font-bold text-slate-800">Recently Blocked Numbers ({{ bl.blockedNumbers.length }})</h3>
              <p class="mt-1 text-slate-600">{{ formatBlocked(bl.blockedNumbers) }}</p>
              <h3 class="mt-4 font-bold text-slate-800">Recently Blocked Emails ({{ bl.blockedEmails.length }})</h3>
              <p class="mt-1 text-slate-600">{{ formatBlocked(bl.blockedEmails) }}</p>
            </div>
          }
        </div>
      }

      @if (tab() === 'featured') {
        <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-600">
              <tr><th class="p-3">Slot #</th><th class="p-3">Profile ID</th><th class="p-3">From Date</th><th class="p-3">To Date</th><th class="p-3 text-right">Save</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (slot of slots(); track slot.sno) {
                <tr>
                  <td class="p-3 font-bold">{{ slot.sno }}</td>
                  <td class="p-3"><input type="text" [(ngModel)]="slot.profileId" class="rounded border border-slate-300 px-2 py-1" /></td>
                  <td class="p-3"><input type="date" [(ngModel)]="slot.fromDate" class="rounded border border-slate-300 px-2 py-1" /></td>
                  <td class="p-3"><input type="date" [(ngModel)]="slot.toDate" class="rounded border border-slate-300 px-2 py-1" /></td>
                  <td class="p-3 text-right">
                    <button type="button" (click)="saveSlot(slot)" class="rounded bg-brand-600 px-3 py-1 font-bold text-white">Save</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (tab() === 'stories') {
        <div class="grid gap-6 lg:grid-cols-12">
          @if (admin.staff()?.isMaintenance) {
            <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
              <h2 class="text-sm font-bold uppercase tracking-wider text-brand-700">Add Success Story</h2>
              <div class="mt-4 space-y-3">
                <input type="text" [(ngModel)]="storyForm.groomId" placeholder="Groom ID (e.g. jb...)" class="input" />
                <input type="text" [(ngModel)]="storyForm.brideId" placeholder="Bride ID (e.g. jb...)" class="input" />
                <input type="text" [(ngModel)]="storyForm.district1" placeholder="Groom District" class="input" />
                <input type="text" [(ngModel)]="storyForm.district2" placeholder="Bride District" class="input" />
                <input type="date" [(ngModel)]="storyForm.marriageDate" class="input" />
                <button type="button" (click)="addStory()" class="w-full rounded-xl bg-brand-600 py-2 text-xs font-bold text-white">Add Story</button>
              </div>
            </div>
          }
          <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-8">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-600">
                <tr><th class="p-3">Groom</th><th class="p-3">Bride</th><th class="p-3">Districts</th><th class="p-3">Marriage Date</th><th class="p-3">Display</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (st of stories(); track st.sno) {
                  <tr>
                    <td class="p-3 font-bold">{{ st.groomId }}</td>
                    <td class="p-3 font-bold">{{ st.brideId }}</td>
                    <td class="p-3">{{ st.district1 }} &amp; {{ st.district2 }}</td>
                    <td class="p-3">{{ st.marriageDate || '-' }}</td>
                    <td class="p-3">
                      <button type="button" (click)="toggleStory(st)"
                              class="rounded px-2.5 py-1 font-bold"
                              [class.bg-emerald-100]="st.display" [class.text-emerald-800]="st.display"
                              [class.bg-slate-100]="!st.display" [class.text-slate-600]="!st.display">
                        {{ st.display ? 'Shown' : 'Hidden' }}
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .tab { @apply rounded-xl px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100; }
    .tab-active { @apply bg-slate-900 text-white hover:bg-slate-800; }
    .label { @apply block text-xs font-semibold uppercase tracking-wider text-slate-600; }
    .input { @apply mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none; }
  `]
})
export class AdminPortalComponent implements OnInit {
  readonly admin = inject(AdminService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly tab = signal<AdminTab>('verify');
  readonly msg = signal<string | null>(null);
  readonly err = signal<string | null>(null);
  readonly pending = signal<PendingProfile[]>([]);
  readonly recentSubs = signal<RecentSubscription[]>([]);
  readonly blocklist = signal<BlocklistResponse | null>(null);
  readonly slots = signal<FeaturedSlot[]>([]);
  readonly stories = signal<SuccessStory[]>([]);

  subIdsInput = '';
  subCountInput = 25;
  blockValue = '';
  storyForm = { groomId: '', brideId: '', district1: '', district2: '', marriageDate: '' };

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.loadTab('verify');
  }

  switchTab(t: AdminTab): void {
    this.tab.set(t);
    this.msg.set(null);
    this.err.set(null);
    this.loadTab(t);
  }

  verify(id: string, approved: boolean): void {
    this.admin.verifyProfile(id, approved).subscribe(res => {
      this.msg.set(res.message);
      this.pending.update(list => list.filter(x => x.id !== id));
    });
  }

  activateSubs(): void {
    const ids = this.subIdsInput.split(',').map(x => x.trim()).filter(Boolean);
    if (ids.length === 0) return;
    this.admin.activateSubscriptions(ids, Number(this.subCountInput)).subscribe(res => {
      this.msg.set(`Updated ${res.updatedCount} subscription(s).` + (res.notFoundIds.length ? ` Not found: ${res.notFoundIds.join(', ')}` : ''));
      this.loadTab('subscriptions');
    });
  }

  updateBlock(block: boolean): void {
    if (!this.blockValue.trim()) return;
    this.admin.updateBlocklist(this.blockValue.trim(), block).subscribe({
      next: res => {
        this.msg.set(res.message);
        this.blockValue = '';
        this.loadTab('blocklist');
      },
      error: e => this.err.set(e?.error?.detail || 'Blocklist action failed.')
    });
  }

  saveSlot(slot: FeaturedSlot): void {
    this.admin.updateFeaturedSlot(slot.sno, slot.profileId, slot.fromDate, slot.toDate).subscribe(res => {
      this.msg.set(res.message);
    });
  }

  addStory(): void {
    if (!this.storyForm.groomId || !this.storyForm.brideId) return;
    this.admin.createSuccessStory({ ...this.storyForm, display: true }).subscribe(st => {
      this.stories.update(list => [st, ...list]);
      this.storyForm = { groomId: '', brideId: '', district1: '', district2: '', marriageDate: '' };
      this.msg.set('Success story added.');
    });
  }

  toggleStory(st: SuccessStory): void {
    this.admin.toggleSuccessStory(st.sno, !st.display).subscribe(() => {
      st.display = !st.display;
    });
  }

  formatBlocked(list: { value: string }[]): string {
    return list.slice(0, 15).map(x => x.value).join(', ') || 'None';
  }

  private loadTab(t: AdminTab): void {
    if (t === 'verify') {
      this.admin.getPendingVerification().subscribe(r => this.pending.set(r));
    } else if (t === 'subscriptions') {
      this.admin.getRecentSubscriptions().subscribe(r => this.recentSubs.set(r));
    } else if (t === 'blocklist') {
      this.admin.getBlocklist().subscribe(r => this.blocklist.set(r));
    } else if (t === 'featured') {
      this.admin.getFeaturedSlots().subscribe(r => this.slots.set(r));
    } else if (t === 'stories') {
      this.admin.getSuccessStories().subscribe(r => this.stories.set(r));
    }
  }
}
