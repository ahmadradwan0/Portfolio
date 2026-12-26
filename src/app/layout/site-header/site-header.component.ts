import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, signal, viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { hasText } from '../../core/models/content-checks';
import { ContentService } from '../../core/services/content.service';
import { ScrollService } from '../../core/services/scroll.service';
import { SocialLinksComponent } from '../../shared/components/social-links/social-links.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, SocialLinksComponent, ThemeToggleComponent],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'closeIfOutside($event.target)',
    '(document:focusin)': 'closeIfOutside($event.target)',
    '(keydown.escape)': 'dismissMenu()',
  },
})
export class SiteHeaderComponent {
  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly toggle = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');
  private readonly content = inject(ContentService);
  private readonly scroll = inject(ScrollService);
  private readonly compact = matchMedia('(max-width: 840px)');

  readonly nav = computed(() => this.content.nav()!);
  readonly profile = this.content.profile;
  readonly topAnchor = this.content.topAnchor;
  readonly items = computed(() => this.nav().items.filter(item =>
    hasText(item?.label) && this.content.hasSection(item.id),
  ));
  readonly activeId = this.scroll.activeSection;
  readonly mobile = signal(this.compact.matches);
  readonly mobileOpen = signal(false);

  constructor() {
    const resize = () => {
      this.mobile.set(this.compact.matches);
      this.mobileOpen.set(false);
      if (this.mobile() && this.element.nativeElement.querySelector('nav:focus-within')) {
        this.toggle().nativeElement.focus({ preventScroll: true });
      }
    };
    this.compact.addEventListener('change', resize);
    inject(DestroyRef).onDestroy(() => this.compact.removeEventListener('change', resize));
  }

  closeIfOutside(target: EventTarget | null): void {
    if (this.mobileOpen() && target instanceof Node && !this.element.nativeElement.contains(target)) {
      this.mobileOpen.set(false);
    }
  }

  dismissMenu(): void {
    if (this.mobileOpen()) {
      this.mobileOpen.set(false);
      this.toggle().nativeElement.focus();
    }
  }
}
