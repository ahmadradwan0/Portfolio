import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { hasText } from '../../../core/models/content-checks';
import { ContentService } from '../../../core/services/content.service';

@Component({
  selector: 'app-social-links',
  standalone: true,
  templateUrl: './social-links.component.html',
  styleUrl: './social-links.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialLinksComponent {
  private readonly content = inject(ContentService);
  readonly header = input(false);
  readonly contact = input(false);
  readonly links = computed(() => {
    const email = this.content.email();
    const links = this.content.social()?.links ?? [];
    return links
      .filter(link => hasText(link?.key) && hasText(link.label) && hasText(link.icon) && hasText(link.href))
      .filter(link => {
        if (this.header()) return link.inHeader;
        return this.contact() ? link.inContact : !link.inContact;
      })
      .map(link => ({ ...link, href: link.href.trim().replace('{email}', email) }))
      .filter(link => /^(https:\/\/|mailto:)\S+$/i.test(link.href));
  });
}
