import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { ContentService } from './core/services/content.service';
import { ScrollService } from './core/services/scroll.service';
import { SiteHeaderComponent } from './layout/site-header/site-header.component';
import { FooterComponent } from './layout/footer/footer.component';
import { HeroComponent } from './sections/hero/hero.component';
import { ProjectsComponent } from './sections/projects/projects.component';
import { AboutComponent } from './sections/about/about.component';
import { ExperienceComponent } from './sections/experience/experience.component';
import { ContactComponent } from './sections/contact/contact.component';

@Component({
  selector: 'app-root',
  standalone: true,
  providers: [ScrollService],
  imports: [
    SiteHeaderComponent,
    HeroComponent,
    ProjectsComponent,
    AboutComponent,
    ExperienceComponent,
    ContactComponent,
    FooterComponent,
  ],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly content = inject(ContentService);
  private readonly scroll = inject(ScrollService);

  constructor() {
    afterNextRender(() => this.scroll.observe());
  }
}
