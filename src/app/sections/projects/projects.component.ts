import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../core/services/content.service';
import { SectionHeaderComponent } from '../../shared/components/section-header/section-header.component';
import { ScrollRevealDirective } from '../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [SectionHeaderComponent, ScrollRevealDirective],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent {
  private readonly content = inject(ContentService);

  readonly data = computed(() => this.content.projects()!);
  readonly activeFilter = signal('all');

  readonly filteredItems = computed(() => {
    const all = this.data().items;
    const key = this.activeFilter();
    return key === 'all' ? all : all.filter(p => p.category === key);
  });

  setFilter(key: string): void {
    this.activeFilter.set(key);
  }
}
