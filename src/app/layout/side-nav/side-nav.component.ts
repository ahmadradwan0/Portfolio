import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ContentService } from '../../core/services/content.service';
import { ScrollService } from '../../core/services/scroll.service';

@Component({
  selector: 'app-side-nav',
  standalone: true,
  templateUrl: './side-nav.component.html',
  styleUrl: './side-nav.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SideNavComponent implements OnDestroy {
  private readonly content = inject(ContentService);
  private readonly scroll = inject(ScrollService);

  readonly items = computed(() => this.content.nav()!.items);
  readonly logo = computed(() => this.content.profile()!.logo);
  readonly activeId = this.scroll.activeSection;
  readonly mobileOpen = signal(false);

  constructor() {
    // afterNextRender fires after the first DOM paint — by then every
    // <section id="..."> from the sibling components is in the document,
    // which is what the scroll-spy needs to measure offsets.
    afterNextRender(() => {
      const ids = this.items().map(i => i.id);
      this.scroll.registerSections(ids);
    });
  }

  ngOnDestroy(): void {
    this.scroll.destroy();
  }

  goTo(id: string, event: Event): void {
    event.preventDefault();
    this.scroll.scrollTo(id);
    this.mobileOpen.set(false);
  }

  toggleMobile(): void {
    this.mobileOpen.update(v => !v);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }
}
