import { DestroyRef, Injectable, NgZone, inject, signal } from '@angular/core';

/** Keep native fragment navigation, including browser history, in sync with the header. */
@Injectable()
export class ScrollService {
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  readonly activeSection = signal('');

  observe(): void {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
    if (!sections.length) return;

    const fragment = () => sections.find(section => '#' + section.id === location.hash);
    const update = (): void => {
      const root = document.documentElement;
      const atEnd = window.scrollY + root.clientHeight >= root.scrollHeight - 2;
      const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const threshold = Math.max(offset + 2, Math.min(200, root.clientHeight * .35));
      let active = sections[0];

      if (atEnd) {
        // Several anchors can land at the same scroll limit on a tall screen.
        const target = fragment();
        if (target && target.getBoundingClientRect().top >= offset - 2) {
          active = target;
        } else if (window.scrollY > 0) {
          active = sections[sections.length - 1];
        }
      } else {
        for (const section of sections) {
          if (section.getBoundingClientRect().top > threshold) break;
          active = section;
        }
      }
      if (active.id !== this.activeSection()) {
        this.zone.run(() => this.activeSection.set(active.id));
      }
    };

    this.zone.runOutsideAngular(() => {
      const resize = new ResizeObserver(update);
      sections.forEach(section => resize.observe(section));
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      window.addEventListener('hashchange', update);
      this.destroyRef.onDestroy(() => {
        resize.disconnect();
        window.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
        window.removeEventListener('hashchange', update);
      });

      // Content is inserted after the initial network requests finish.
      fragment()?.scrollIntoView({ behavior: 'instant' });
      update();
    });
  }
}
