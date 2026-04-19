import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../core/services/content.service';
import { SectionHeaderComponent } from '../../shared/components/section-header/section-header.component';
import { ScrollRevealDirective } from '../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [SectionHeaderComponent, ScrollRevealDirective],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {
  private readonly content = inject(ContentService);

  readonly data = computed(() => this.content.about()!);
  readonly profile = computed(() => this.content.profile()!);
  readonly activeTab = signal<string>('Skills');

  constructor() {
    // Initialize to first tab defined in JSON so it survives tab renames
    const first = this.data().tabs[0];
    if (first) {
      this.activeTab.set(first);
    }
  }

  setTab(tab: string): void {
    this.activeTab.set(tab);
  }
}
