import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';
import { hasText } from '../../core/models/content-checks';
import { ProjectDetail } from '../../core/models/content.model';
import { ContentService } from '../../core/services/content.service';
import { createPanelSwap } from '../../shared/panel-swap';
import { ProjectCardComponent } from './project-card.component';

function projectDetails(items?: ProjectDetail[]): ProjectDetail[] {
  return Array.isArray(items)
    ? items.filter(item => hasText(item?.title) && hasText(item.description))
    : [];
}

function projectUrl(value?: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [ProjectCardComponent],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent {
  private readonly content = inject(ContentService);

  readonly data = computed(() => this.content.projects()!);
  readonly projects = computed(() => {
    const { items, fallbackIcon, sourceLabel, demoLabel, featured, overviewLabel, featuresLabel } = this.data();
    return items.map(project => {
      const icon = project.icon?.trim();
      const style = icon ? project.iconStyle ?? 'solid' : 'solid';
      const feature = featured?.id === project.id && hasText(featured.label) ? featured : null;
      return {
        ...project,
        feature,
        studyLabel: this.content.studyFor(project.id) ? this.content.caseStudies()?.linkLabel : undefined,
        categories: (project.categories ?? []).map(name => name.trim()).filter(Boolean),
        tech: (project.tech ?? []).map(name => name.trim()).filter(Boolean),
        steps: projectDetails(project.steps),
        highlights: hasText(overviewLabel) && hasText(featuresLabel)
          && hasText(project.overview) && hasText(project.features)
          ? [
              { title: overviewLabel, description: project.overview },
              { title: featuresLabel, description: project.features },
            ]
          : undefined,
        panelColors: Array.isArray(project.panelColors) && project.panelColors.length >= 2
          && project.panelColors.every(color => hasText(color) && /^#[0-9a-f]{6}$/i.test(color))
          ? project.panelColors : undefined,
        iconClass: 'fa-' + style + ' fa-' + (icon || fallbackIcon),
        github: sourceLabel.trim() ? projectUrl(project.github) : undefined,
        demo: demoLabel.trim() ? projectUrl(project.demo) : undefined,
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

  readonly activeFilter = linkedSignal(() => {
    const filters = this.filters();
    return filters.find(filter => filter.key === history.state?.projectCategory) ?? filters.at(0);
  });
  readonly swapFilter = createPanelSwap();

  constructor() {
    // Keep the category and source link with the home scroll position for Back and Forward.
    const router = inject(Router);
    router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (!(event instanceof NavigationStart) || event.navigationTrigger !== 'imperative') return;
      const filter = this.activeFilter();
      const studyCard = router.currentNavigation()?.extras.state?.['studyCard'];
      if (filter || studyCard) {
        history.replaceState({ ...history.state, projectCategory: filter?.key, studyCard }, '');
      }
    });
  }

  readonly filteredItems = computed(() => {
    const category = this.activeFilter()?.key;
    const items = category
      ? this.projects().filter(project => project.categories.includes(category))
      : this.projects();
    const featured = items.find(project => project.feature);
    return featured ? [featured, ...items.filter(project => project !== featured)] : items;
  });

  readonly showPair = computed(() => this.projects().some(project => project.feature)
    && this.filteredItems().filter(project => !project.feature).length === 2);
}
