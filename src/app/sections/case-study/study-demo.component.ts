import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { StudyDemo } from '../../core/models/case-study.model';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-study-demo',
  templateUrl: './study-demo.component.html',
  styleUrl: './study-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudyDemoComponent {
  private readonly theme = inject(ThemeService);
  readonly demo = input.required<StudyDemo>();
  readonly current = linkedSignal({ source: this.demo, computation: () => 0 });
  readonly step = computed(() => this.demo().steps[this.current()]);
  readonly image = computed(() => {
    const image = this.step().image;
    return this.theme.isDark() && image?.dark ? image.dark : image?.src;
  });
  readonly failed = linkedSignal({ source: this.image, computation: () => false });
}
