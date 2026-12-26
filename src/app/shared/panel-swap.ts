import { ChangeDetectorRef, WritableSignal, inject } from '@angular/core';

/** Animate a user selection between two naturally sized lists. */
export function createPanelSwap() {
  const changes = inject(ChangeDetectorRef);
  let animation: Animation | undefined;

  return function swap<T>(panel: HTMLElement, selected: WritableSignal<T>, next: T): void {
    if (selected() === next) return;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animation?.cancel();
      selected.set(next);
      return;
    }

    // On a rapid second selection, continue from the frame the reader can see.
    const style = getComputedStyle(panel);
    const running = animation?.playState === 'running';
    const before = {
      height: panel.getBoundingClientRect().height + 'px',
      opacity: running ? style.opacity : '.3',
      translate: running ? style.translate : '0 4px',
      overflow: 'clip',
    };
    animation?.cancel();
    selected.set(next);
    changes.detectChanges();
    const after = panel.getBoundingClientRect().height;
    animation = panel.animate([
      before,
      { height: after + 'px', opacity: 1, translate: 'none', overflow: 'clip' },
    ], {
      duration: Number(style.getPropertyValue('--motion-swap-ms')),
      easing: style.getPropertyValue('--motion-ease').trim(),
    });
  };
}
