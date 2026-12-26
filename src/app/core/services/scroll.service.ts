import { ViewportScroller } from '@angular/common';
import { DestroyRef, Injectable, NgZone, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, Scroll } from '@angular/router';

@Injectable()
export class ScrollService {
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly viewport = inject(ViewportScroller);
  private sections: HTMLElement[] = [];
  readonly activeSection = signal('');

  observe(): void {
    let page: URL | undefined;
    let restoring = false;
    const update = () => this.updateSection();
    const resize = new ResizeObserver(update);

    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      this.destroyRef.onDestroy(() => {
        resize.disconnect();
        window.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
      });
    });

    // Angular emits Scroll after rendering the outlet, including lazy routes.
    // Use the browser's scroll-padding for anchors and the router's saved positions for Back.
    this.viewport.setHistoryScrollRestoration('manual');
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      if (event instanceof NavigationStart) restoring = !!event.restoredState?.navigationId;
      if (!(event instanceof Scroll)) return;

      const previous = page;
      page = new URL(location.href);
      const changed = previous?.pathname !== page.pathname;
      if (changed) {
        resize.disconnect();
        this.sections = Array.from(document.querySelectorAll<HTMLElement>('app-home section[id]'));
        this.sections.forEach(section => resize.observe(section));
      }

      const anchor = event.anchor ? document.getElementById(event.anchor) : null;
      if (restoring && event.position) {
        this.viewport.scrollToPosition(event.position, { behavior: 'instant' });
        if (changed && this.sections.length && history.state?.studyCard) {
          const link = document.getElementById(history.state.studyCard);
          if (link) this.focusStudyLink(link);
        }
      } else if (anchor?.matches('a.study-link')) {
        anchor.closest('article')?.scrollIntoView({ block: 'center', behavior: 'instant' });
        this.focusStudyLink(anchor);
      } else if (anchor) {
        anchor.scrollIntoView({ behavior: changed ? 'instant' : 'auto' });
        if (anchor.matches('section')) anchor.tabIndex = -1;
        anchor.focus({ preventScroll: true });
      } else if (changed) {
        this.viewport.scrollToPosition([0, 0], { behavior: 'instant' });
        if (previous) document.getElementById('content')?.focus({ preventScroll: true });
      }
      update();
    });
  }

  private focusStudyLink(link: HTMLElement): void {
    link.focus({ preventScroll: true });
    // Keep the exact restored position unless the sticky header or viewport hides the link.
    const bounds = link.getBoundingClientRect();
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (bounds.top < offset || bounds.bottom > window.innerHeight) {
      link.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  private updateSection(): void {
    if (!this.sections.length) {
      this.activeSection.set('projects');
      return;
    }

    const root = document.documentElement;
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const threshold = Math.max(offset + 2, Math.min(200, root.clientHeight * .35));
    const atEnd = window.scrollY + root.clientHeight >= root.scrollHeight - 2;
    let active = this.sections[0];

    if (atEnd) {
      // Several anchors can land at the same scroll limit on a tall screen.
      const target = this.sections.find(section => '#' + section.id === location.hash);
      if (target && target.getBoundingClientRect().top >= offset - 2) {
        active = target;
      } else if (window.scrollY > 0) {
        active = this.sections[this.sections.length - 1];
      }
    } else {
      for (const section of this.sections) {
        if (section.getBoundingClientRect().top > threshold) break;
        active = section;
      }
    }
    if (active.id !== this.activeSection()) {
      this.zone.run(() => this.activeSection.set(active.id));
    }
  }
}
