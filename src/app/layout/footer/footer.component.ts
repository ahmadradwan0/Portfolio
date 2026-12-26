import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../core/services/content.service';
import { SocialLinksComponent } from '../../shared/components/social-links/social-links.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, SocialLinksComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  private readonly content = inject(ContentService);
  readonly profile = this.content.profile;
  readonly topLabel = computed(() => this.content.nav()?.topLabel);
  readonly copyright = computed(() => {
    const person = this.profile();
    if (!person?.copyright) return '';
    return person.copyright.replace('{year}', String(new Date().getFullYear())).replace('{name}', person.name);
  });
}
