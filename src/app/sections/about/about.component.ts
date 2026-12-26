import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { hasText } from '../../core/models/content-checks';
import { ContentService } from '../../core/services/content.service';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {
  private readonly content = inject(ContentService);

  readonly data = computed(() => this.content.about()!);
  readonly facts = computed(() => {
    const profile = this.content.profile();
    if (!profile) return [];
    return this.data().facts
      .filter(fact => (fact?.field === 'location' || fact?.field === 'yearsExperience')
        && hasText(fact.text) && hasText(profile[fact.field]))
      .map(fact => ({ ...fact, text: fact.text.replace('{value}', profile[fact.field]) }));
  });

  readonly topics = computed(() => {
    const data = this.data();
    return data.tabs.filter(tab => {
      if (!hasText(tab?.label)) return false;
      switch (tab.key) {
        case 'skills':
          return Array.isArray(data.skills) && data.skills.length && data.skills.every(skill => hasText(skill?.name));
        case 'education':
        case 'certifications': {
          const items = data[tab.key];
          return Array.isArray(items) && items.length && items.every(item => hasText(item?.title));
        }
        default:
          return false;
      }
    });
  });
  readonly activeTopic = linkedSignal(() => this.topics()[0]?.key);
}
