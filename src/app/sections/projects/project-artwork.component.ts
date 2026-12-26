import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone,
  afterNextRender, inject, input, linkedSignal,
} from '@angular/core';
import { hasText } from '../../core/models/content-checks';
import { ProjectFeature, ProjectItem } from '../../core/models/content.model';

@Component({
  selector: 'app-project-artwork',
  standalone: true,
  host: {
    '[class.scene]': '!!feature()',
    '[style.--project-accent]': 'project().accent',
    'aria-hidden': 'true',
  },
  template: `
    @if (image(); as src) {
      <img [src]="src" alt="" loading="lazy" (error)="image.set(undefined)">
    } @else {
      <i [class]="iconClass()"></i>
    }
  `,
  styleUrl: './project-artwork.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectArtworkComponent {
  readonly project = input.required<ProjectItem>();
  readonly feature = input.required<ProjectFeature | null>();
  readonly iconClass = input.required<string>();
  readonly image = linkedSignal(() => {
    const { featuredImage, image } = this.project();
    return this.feature() && hasText(featuredImage) ? featuredImage.trim() : image?.trim();
  });

  private readonly scene = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (this.feature()?.tilt === true && this.image()) {
        this.zone.runOutsideAngular(() => this.trackPointer(this.scene.nativeElement));
      }
    });
  }

  private trackPointer(scene: HTMLElement): void {
    const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    const reset = () => scene.style.removeProperty('--tilt');

    // Measure the stationary frame. Only the illustration receives the transform.
    scene.addEventListener('pointermove', event => {
      if (!motion.matches || event.pointerType !== 'mouse' || scene.getAnimations().length) return;
      const rect = scene.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * 2 - 1;
      const y = (event.clientY - rect.top) / rect.height * 2 - 1;
      const scale = 4 / Math.max(1, Math.hypot(x, y));
      scene.style.setProperty('--tilt', `translateY(-3px) rotateX(${-scale * y}deg) rotateY(${scale * x}deg)`);
    }, options);
    scene.addEventListener('pointerleave', reset, options);
    scene.addEventListener('pointercancel', reset, options);
    motion.addEventListener('change', reset, options);
    this.destroyRef.onDestroy(() => controller.abort());
  }
}
