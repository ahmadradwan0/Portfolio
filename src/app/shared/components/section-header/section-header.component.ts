import { ChangeDetectionStrategy, Component, input } from '@angular/core';

type AccentKey = 'accent' | 'accent2' | 'accent3';

@Component({
  selector: 'app-section-header',
  standalone: true,
  templateUrl: './section-header.component.html',
  styleUrl: './section-header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionHeaderComponent {
  readonly number = input.required<string>();
  readonly label = input.required<string>();
  readonly accent = input<AccentKey>('accent');
}
