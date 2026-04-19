import { Injectable, NgZone, inject, signal } from '@angular/core';

/**
 * Tracks the currently-visible section and provides smooth jumps.
 * Sections register themselves on init; the service attaches a
 * single passive scroll listener (outside the Angular zone so we
 * don't trigger change detection on every pixel).
 */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  private readonly zone = inject(NgZone);

  readonly activeSection = signal<string>('');

  private sectionIds: string[] = [];
  private scrollHandler?: () => void;
  private readonly offset = 200;

  registerSections(ids: string[]): void {
    this.sectionIds = ids;
    if (ids.length === 0) {
      return;
    }
    this.activeSection.set(ids[0]);
    this.updateActive();

    this.zone.runOutsideAngular(() => {
      this.scrollHandler = () => this.updateActive();
      window.addEventListener('scroll', this.scrollHandler, { passive: true });
    });
  }

  destroy(): void {
    if (this.scrollHandler) {
      window.removeEventListener('scroll', this.scrollHandler);
      this.scrollHandler = undefined;
    }
  }

  scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  private updateActive(): void {
    const position = window.scrollY + this.offset;
    for (let i = this.sectionIds.length - 1; i >= 0; i--) {
      const id = this.sectionIds[i];
      const el = document.getElementById(id);
      if (el && position >= el.offsetTop) {
        if (this.activeSection() !== id) {
          this.zone.run(() => this.activeSection.set(id));
        }
        return;
      }
    }
  }
}
