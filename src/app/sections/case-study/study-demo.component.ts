import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { StudyDemo } from '../../core/models/case-study.model';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-study-demo',
  templateUrl: './study-demo.component.html',
  styleUrls: ['./study-demo.component.css', '../../shared/swap-panel.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudyDemoComponent {
  private readonly theme = inject(ThemeService);
  readonly demo = input.required<StudyDemo>();
  readonly current = linkedSignal({ source: this.demo, computation: () => 0 });
  readonly images = computed(() => this.demo().steps.map(({ image }) =>
    image && { src: this.theme.isDark() && image.dark ? image.dark : image.src, alt: image.alt },
  ));
  readonly failed = linkedSignal({ source: this.images, computation: () => new Set<number>() });

  hideImage(index: number): void {
    this.failed.update(failed => new Set(failed).add(index));
  }
}
