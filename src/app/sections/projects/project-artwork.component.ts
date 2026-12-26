import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';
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
      @if (live() !== 'off') {
        <svg class="cover" focusable="false" [style.opacity]="live() === 'ready' ? 1 : 0">
          <use #drawing [attr.href]="src + '#artwork'" width="100%" height="100%"
               (load)="checkDrawing(drawing)" (error)="live.set('off')" />
        </svg>
      }
      @if (live() !== 'ready') {
        <img class="cover" [src]="src" alt="" loading="lazy" (error)="image.set(undefined)">
      }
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

  readonly live = linkedSignal<'off' | 'pending' | 'ready'>(() => {
    const src = this.image();
    const { motion, image } = this.project();
    if (motion !== 'live' || !src || src !== image?.trim()) return 'off';
    return /^assets\/images\/(?:[\w-]+\/)*[\w.-]+\.svg$/i.test(src) ? 'pending' : 'off';
  });

  // A valid SVG file can still lack #artwork. Keep the image until the fragment renders.
  checkDrawing(drawing: Element): void {
    const { width, height } = drawing.getBoundingClientRect();
    this.live.set(width && height ? 'ready' : 'off');
  }
}
