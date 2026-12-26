import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ContentService } from './core/services/content.service';
import { ScrollService } from './core/services/scroll.service';
import { SiteHeaderComponent } from './layout/site-header/site-header.component';
import { FooterComponent } from './layout/footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  providers: [ScrollService],
  imports: [SiteHeaderComponent, RouterOutlet, FooterComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly content = inject(ContentService);

  constructor() {
    inject(ScrollService).observe();
  }
}
