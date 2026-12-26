import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { ContentService } from '../../core/services/content.service';

function projectUrl(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

@Component({
  selector: 'app-projects',
  standalone: true,
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent {
  private readonly content = inject(ContentService);

  readonly data = computed(() => this.content.projects()!);
  readonly projects = computed(() => {
    const { items, fallbackIcon, sourceLabel, demoLabel } = this.data();
    return items.map(project => {
      const icon = project.icon?.trim();
      const style = icon ? project.iconStyle ?? 'solid' : 'solid';
      return {
        ...project,
        categories: (project.categories ?? []).map(name => name.trim()).filter(Boolean),
        tech: (project.tech ?? []).map(name => name.trim()).filter(Boolean),
        image: signal(project.image?.trim()),
        iconClass: 'fa-' + style + ' fa-' + (icon || fallbackIcon),
        github: sourceLabel.trim() ? projectUrl(project.github) : null,
        demo: demoLabel.trim() ? projectUrl(project.demo) : null,
      };
    });
  });

  readonly filters = computed(() => {
    const projects = this.projects();
    const names = new Set(projects.flatMap(project => project.categories));
    const categories = [...names].filter(name =>
      projects.some(project => !project.categories.includes(name)),
    );
    if (!categories.length || !this.data().allLabel.trim()) return [];
    return [
      { key: null, label: this.data().allLabel },
      ...categories.map(name => ({ key: name, label: name })),
    ];
  });

  readonly activeFilter = linkedSignal(() => this.filters()[0]);
  readonly filteredItems = computed(() => {
    const category = this.activeFilter()?.key;
    if (!category) return this.projects();
    return this.projects().filter(project => project.categories.includes(category));
  });
}
