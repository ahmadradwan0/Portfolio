import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { hasText } from '../../core/models/content-checks';
import { HeroCta } from '../../core/models/content.model';
import { ContentService } from '../../core/services/content.service';
import { ServerMotionComponent } from './server/server-motion.component';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ServerMotionComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  private readonly content = inject(ContentService);

  readonly hero = computed(() => this.content.hero()!);
  readonly profile = this.content.profile;
  readonly bio = computed(() => {
    const name = this.profile()?.name;
    const bio = this.hero().bio;
    if (!name && bio.includes('{name}')) return '';
    return bio.replace('{name}', name ?? '');
  });
  readonly primary = computed(() => this.visibleAction(this.hero().primaryCta));
  readonly secondary = computed(() => this.visibleAction(this.hero().secondaryCta));
  readonly resume = computed(() => {
    const profile = this.profile();
    const href = profile?.resumePath?.trim();
    const label = profile?.resumeLabel?.trim();
    return href && label ? { href, label } : null;
  });
  readonly imageFailed = signal(false);

  private visibleAction(action: HeroCta): HeroCta | null {
    if (!hasText(action?.label) || !hasText(action.href)) return null;
    if (action.href.startsWith('#') && !this.content.hasSection(action.href.slice(1))) return null;
    return action;
  }
}
