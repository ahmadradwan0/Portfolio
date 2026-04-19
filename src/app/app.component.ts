import { ChangeDetectionStrategy, Component } from '@angular/core';

import { SideNavComponent } from './layout/side-nav/side-nav.component';
import { ThemeToggleComponent } from './layout/theme-toggle/theme-toggle.component';
import { FooterComponent } from './layout/footer/footer.component';

import { HeroComponent } from './sections/hero/hero.component';
import { ProjectsComponent } from './sections/projects/projects.component';
import { AboutComponent } from './sections/about/about.component';
import { ExperienceComponent } from './sections/experience/experience.component';
import { ContactComponent } from './sections/contact/contact.component';

/**
 * Site composition.
 * Adding a new section is three steps:
 *   1. Create its component under src/app/sections/<n>/
 *   2. Import it here and drop its tag in app.component.html
 *   3. Register an entry in src/assets/content/nav.json
 * Removing is the reverse.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    SideNavComponent,
    ThemeToggleComponent,
    FooterComponent,
    HeroComponent,
    ProjectsComponent,
    AboutComponent,
    ExperienceComponent,
    ContactComponent,
  ],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
