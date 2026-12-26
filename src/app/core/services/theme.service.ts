import { Injectable, Injector, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { fadePage } from '../page-fade';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'theme-preference';

/**
 * Controls the site theme.
 * Theme is applied as `data-theme` on <html> so both CSS variables
 * and Tailwind's dark: variants respond to the same flip.
 * Preference is persisted in localStorage and defaults to the OS
 * preference on first visit.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly injector = inject(Injector);
  private readonly _theme = signal<ThemeMode>(this.readInitial());
  readonly theme = computed(() => this._theme());
  readonly isDark = computed(() => this._theme() === 'dark');

  constructor() {
    // Reflect signal changes into the DOM + localStorage.
    effect(() => {
      const value = this._theme();
      document.documentElement.setAttribute('data-theme', value);
      try {
        localStorage.setItem(STORAGE_KEY, value);
      } catch {
        /* storage disabled — ignore */
      }
    });
  }

  toggle(): void {
    const change = () => this.set(this.isDark() ? 'light' : 'dark');
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      change();
      return;
    }

    const transition = document.startViewTransition(() => {
      change();
      // Capture the new palette, icon and any themed project image in the same frame.
      return new Promise<void>(resolve => afterNextRender(() => resolve(), { injector: this.injector }));
    });
    fadePage(transition, 'theme');
  }

  set(mode: ThemeMode): void {
    this._theme.set(mode);
  }

  private readInitial(): ThemeMode {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        return stored;
      }
    } catch {
      /* ignore */
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
