import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContentService } from '../core/services/content.service';
import { AboutComponent } from '../sections/about/about.component';
import { ContactComponent } from '../sections/contact/contact.component';
import { ExperienceComponent } from '../sections/experience/experience.component';
import { HeroComponent } from '../sections/hero/hero.component';
import { ProjectsComponent } from '../sections/projects/projects.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeroComponent, ProjectsComponent, ExperienceComponent, AboutComponent, ContactComponent],
  templateUrl: './home.component.html',
  styles: [':host > * { display: block; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  readonly content = inject(ContentService);
}
