import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ContentService } from '../../core/services/content.service';
import { ScrollService } from '../../core/services/scroll.service';
import { ScrollRevealDirective } from '../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ScrollRevealDirective],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent implements OnInit {
  private readonly content = inject(ContentService);
  private readonly scroll = inject(ScrollService);
  private readonly destroyRef = inject(DestroyRef);

  readonly hero = computed(() => this.content.hero()!);
  readonly profile = computed(() => this.content.profile()!);
  readonly socials = computed(() => this.content.social()!.links);
  readonly typed = signal('');

  private timer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.runTypewriter();
    this.destroyRef.onDestroy(() => {
      if (this.timer) {
        clearTimeout(this.timer);
      }
    });
  }

  onPrimaryCtaClick(event: Event): void {
    const target = this.hero().primaryCta.href;
    if (target.startsWith('#')) {
      event.preventDefault();
      this.scroll.scrollTo(target.slice(1));
    }
  }

  onScrollHintClick(event: Event): void {
    event.preventDefault();
    this.scroll.scrollTo('projects');
  }

  private runTypewriter(): void {
    const roles = this.hero().typewriterRoles;
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    const tick = (): void => {
      const current = roles[roleIdx];
      if (!deleting) {
        this.typed.set(current.slice(0, charIdx + 1));
        charIdx++;
        if (charIdx === current.length) {
          deleting = true;
          this.timer = setTimeout(tick, 1800);
          return;
        }
      } else {
        this.typed.set(current.slice(0, charIdx - 1));
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
        }
      }
      this.timer = setTimeout(tick, deleting ? 60 : 90);
    };

    this.timer = setTimeout(tick, 600);
  }
}
