import { Injectable, computed, inject, signal } from '@angular/core';
import { ProfileSearchService } from './profile-search.service';

export interface OpenPhotoGalleryOptions {
  profileId: string;
  profileName?: string;
  photoUrls?: string[];
  fallbackThumbnailUrl?: string | null;
  initialIndex?: number;
}

@Injectable({ providedIn: 'root' })
export class PhotoGalleryService {
  private readonly searchService = inject(ProfileSearchService);

  readonly isOpen = signal(false);
  readonly profileId = signal('');
  readonly profileName = signal('');
  readonly photos = signal<string[]>([]);
  readonly selectedIndex = signal(0);
  readonly loading = signal(false);

  readonly selectedPhoto = computed(() => {
    const list = this.photos();
    if (list.length === 0) {
      return null;
    }
    const idx = Math.min(Math.max(0, this.selectedIndex()), list.length - 1);
    return list[idx];
  });

  open(options: OpenPhotoGalleryOptions): void {
    const normalized = this.normalizeUrls(options.photoUrls ?? []);
    const fallback = this.searchService.resolveMediaUrl(options.fallbackThumbnailUrl);

    this.profileId.set(options.profileId);
    this.profileName.set(options.profileName?.trim() || options.profileId);
    this.isOpen.set(true);

    if (normalized.length > 0) {
      const startIdx = Math.min(Math.max(0, options.initialIndex ?? 0), normalized.length - 1);
      this.photos.set(normalized);
      this.selectedIndex.set(startIdx);
      this.loading.set(false);
      return;
    }

    // Fallback: show thumbnail immediately while fetching full gallery from profile detail API
    this.photos.set(fallback ? [fallback] : []);
    this.selectedIndex.set(0);
    this.loading.set(true);

    const requestedId = options.profileId;
    this.searchService.getById(requestedId).subscribe({
      next: detail => {
        if (!this.isOpen() || this.profileId() !== requestedId) {
          return;
        }
        const resolved = this.normalizeUrls(detail.photoUrls ?? []);
        if (resolved.length > 0) {
          this.photos.set(resolved);
          const startIdx = Math.min(Math.max(0, options.initialIndex ?? 0), resolved.length - 1);
          this.selectedIndex.set(startIdx);
        }
        this.loading.set(false);
      },
      error: () => {
        if (this.profileId() === requestedId) {
          this.loading.set(false);
        }
      }
    });
  }

  select(index: number): void {
    const list = this.photos();
    if (index >= 0 && index < list.length) {
      this.selectedIndex.set(index);
    }
  }

  prev(): void {
    const count = this.photos().length;
    if (count <= 1) {
      return;
    }
    this.selectedIndex.set((this.selectedIndex() - 1 + count) % count);
  }

  next(): void {
    const count = this.photos().length;
    if (count <= 1) {
      return;
    }
    this.selectedIndex.set((this.selectedIndex() + 1) % count);
  }

  close(): void {
    this.isOpen.set(false);
    this.loading.set(false);
  }

  private normalizeUrls(rawUrls: string[]): string[] {
    const resolved = rawUrls
      .map(url => this.searchService.resolveMediaUrl(url))
      .filter((url): url is string => !!url);

    // If full-resolution photos exist alongside thumbnail*.jpg variants, show full-res images only.
    const fullSize = resolved.filter(url => !/\/thumbnail[^/]*$/i.test(url));
    return fullSize.length > 0 ? fullSize : resolved;
  }
}
