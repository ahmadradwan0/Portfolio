import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { hasText } from '../../core/models/content-checks';
import { ContentService } from '../../core/services/content.service';
import { createPanelSwap } from '../../shared/panel-swap';
import { ProfileJsonComponent } from './profile-json.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [ProfileJsonComponent],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css', '../../shared/swap-panel.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {
  private readonly content = inject(ContentService);

  readonly data = computed(() => this.content.about()!);
  readonly showJson = signal(false);
  readonly jsonView = computed(() => {
    const view = this.data().jsonView;
    if (!view || ![view.switchLabel, view.bioLabel, view.jsonLabel, view.fileName].every(hasText)
      || !view.fields || typeof view.fields !== 'object' || Array.isArray(view.fields)) return null;

    // Share the public profile and headline without duplicating copy in about.json.
    const profile = this.content.profile();
    const hero = this.content.hero();
    const replacements = new Map([
      ['{name}', profile?.name ?? ''],
      ['{location}', profile?.location ?? ''],
      ['{role}', [hero?.headlineLine1, hero?.headlineLine2].filter(hasText).join(' ').replace(/\.$/, '')],
    ]);
    const fields: Record<string, string | string[]> = {};
    for (const [key, value] of Object.entries(view.fields)) {
      if (!hasText(key)) continue;
      if (Array.isArray(value)) {
        const items = value.filter(hasText);
        if (items.length) fields[key] = items;
      } else {
        const text = replacements.get(value) ?? value;
        if (hasText(text)) fields[key] = text;
      }
    }
    return Object.keys(fields).length ? { ...view, fields } : null;
  });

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
  readonly swapTopic = createPanelSwap();
}
