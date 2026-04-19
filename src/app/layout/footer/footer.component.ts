import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ContentService } from '../../core/services/content.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  private readonly content = inject(ContentService);

  readonly logo = computed(() => this.content.profile()!.logo);
  readonly name = computed(() => this.content.profile()!.name);
  readonly socials = computed(() => this.content.social()!.links);
  readonly year = new Date().getFullYear();
}
