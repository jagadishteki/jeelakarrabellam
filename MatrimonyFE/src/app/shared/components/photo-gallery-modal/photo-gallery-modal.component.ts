import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PhotoGalleryService } from '../../../core/services/photo-gallery.service';

@Component({
  selector: 'app-photo-gallery-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (gallery.isOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm print:hidden"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="gallery.profileName() + ' photos'"
        (click)="gallery.close()"
      >
        <div
          class="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 text-white shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <!-- Header -->
          <div class="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-3.5">
            <div class="flex min-w-0 items-center gap-2.5">
              <span class="shrink-0 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-bold text-white">
                {{ gallery.profileId() }}
              </span>
              <h2 class="truncate font-serif text-base font-bold text-white sm:text-lg">
                {{ gallery.profileName() }}
              </h2>
              @if (gallery.photos().length > 0) {
                <span class="shrink-0 text-xs font-medium text-slate-400">
                  ({{ gallery.selectedIndex() + 1 }} / {{ gallery.photos().length }})
                </span>
              }
            </div>

            <button
              type="button"
              (click)="gallery.close()"
              aria-label="Close photo viewer"
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-lg font-bold text-slate-200 transition hover:bg-slate-700 hover:text-white"
            >
              &times;
            </button>
          </div>

          <!-- Big Selected Image Stage -->
          <div class="relative flex min-h-[280px] flex-1 items-center justify-center bg-slate-950/70 p-4 sm:min-h-[420px]">
            @if (gallery.selectedPhoto(); as activeUrl) {
              <img
                [src]="activeUrl"
                [alt]="gallery.profileName() + ' photo ' + (gallery.selectedIndex() + 1)"
                class="max-h-[62vh] max-w-full rounded-xl object-contain shadow-lg"
              />
            } @else if (gallery.loading()) {
              <p class="text-sm text-slate-400">Loading photos...</p>
            } @else {
              <p class="text-sm text-slate-400">No photos available for this profile.</p>
            }

            @if (gallery.photos().length > 1) {
              <button
                type="button"
                (click)="gallery.prev()"
                aria-label="Previous photo"
                class="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/80 text-2xl font-bold text-white shadow-lg ring-1 ring-white/15 transition hover:bg-brand-600"
              >
                &#8249;
              </button>
              <button
                type="button"
                (click)="gallery.next()"
                aria-label="Next photo"
                class="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/80 text-2xl font-bold text-white shadow-lg ring-1 ring-white/15 transition hover:bg-brand-600"
              >
                &#8250;
              </button>
            }
          </div>

          <!-- Bottom Thumbnail Strip -->
          @if (gallery.photos().length > 0) {
            <div class="border-t border-slate-800 bg-slate-900/95 px-5 py-3.5">
              <div class="flex items-center justify-center gap-3 overflow-x-auto pb-1">
                @for (url of gallery.photos(); track url; let idx = $index) {
                  <button
                    type="button"
                    (click)="gallery.select(idx)"
                    [attr.aria-label]="'View photo ' + (idx + 1)"
                    [attr.aria-current]="idx === gallery.selectedIndex() ? 'true' : null"
                    class="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-20 sm:w-20"
                    [class.border-brand-500]="idx === gallery.selectedIndex()"
                    [class.ring-2]="idx === gallery.selectedIndex()"
                    [class.ring-brand-400]="idx === gallery.selectedIndex()"
                    [class.border-slate-700]="idx !== gallery.selectedIndex()"
                    [class.opacity-60]="idx !== gallery.selectedIndex()"
                    [class.hover:opacity-100]="idx !== gallery.selectedIndex()"
                  >
                    <img
                      [src]="url"
                      [alt]="gallery.profileName() + ' thumbnail ' + (idx + 1)"
                      class="h-full w-full object-cover"
                    />
                  </button>
                }
              </div>
              @if (gallery.loading()) {
                <p class="mt-2 text-center text-xs text-slate-400">Loading all profile photos...</p>
              }
            </div>
          }
        </div>
      </div>
    }
  `
})
export class PhotoGalleryModalComponent {
  readonly gallery = inject(PhotoGalleryService);

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.gallery.isOpen()) {
      return;
    }

    if (event.key === 'Escape') {
      this.gallery.close();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.gallery.prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.gallery.next();
    }
  }
}
