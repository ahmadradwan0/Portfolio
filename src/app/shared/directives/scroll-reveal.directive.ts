import { Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Applies a CSS-driven reveal animation when the element enters the viewport.
 * Usage:
 *   <div appScrollReveal>…</div>
 *   <div appScrollReveal [delay]="150" [from]="'left'">…</div>
 *
 * Corresponding CSS classes (.reveal, .reveal-visible, .reveal-from-left/right)
 * live in src/styles.css so all sections stay consistent.
 */
@Directive({
  selector: '[appScrollReveal]',
  standalone: true,
})
export class ScrollRevealDirective {
  private readonly el = inject(ElementRef<HTMLElement>);

  readonly delay = input<number>(0);
  readonly threshold = input<number>(0.12);
  readonly from = input<'up' | 'left' | 'right'>('up');

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      node.classList.add('reveal');
      if (this.from() === 'left') {
        node.classList.add('reveal-from-left');
      } else if (this.from() === 'right') {
        node.classList.add('reveal-from-right');
      }
      if (this.delay() > 0) {
        node.style.transitionDelay = `${this.delay()}ms`;
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            node.classList.add('reveal-visible');
            observer.disconnect();
          }
        },
        { threshold: this.threshold() },
      );
      observer.observe(node);
    });
  }
}
