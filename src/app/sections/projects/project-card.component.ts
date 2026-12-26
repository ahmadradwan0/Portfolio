import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, inject,
  input, linkedSignal, viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectDetail, ProjectFeature, ProjectItem, ProjectsContent } from '../../core/models/content.model';
import { ProjectArtworkComponent } from './project-artwork.component';

interface CardProject extends ProjectItem {
  feature: ProjectFeature | null;
  studyLabel?: string;
  iconClass: string;
  highlights?: ProjectDetail[];
}

@Component({
  selector: 'article[app-project-card]',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, ProjectArtworkComponent],
  templateUrl: './project-card.component.html',
  styleUrls: ['./project-card.component.css', './project-preview.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown.escape)': 'onEscape($event)' },
})
export class ProjectCardComponent {
  readonly project = input.required<CardProject>();
  readonly labels = input.required<ProjectsContent>();
  readonly index = input.required<number>();
  readonly filterKey = input<string | null>();
  readonly expanded = linkedSignal({ source: this.filterKey, computation: () => false });

  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly card = inject(ElementRef<HTMLElement>);
  private readonly sheet = viewChild.required<ElementRef<HTMLElement>>('sheet');
  private readonly poster = viewChild.required('poster', { read: ElementRef<HTMLElement> });
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  onEscape(event: Event): void {
    if (this.expanded()) {
      event.preventDefault();
      this.toggle();
    }
  }

  toggle(): void {
    if (!this.project().feature) {
      this.expanded.update(open => !open);
      const trigger = this.trigger().nativeElement;
      trigger.focus({ preventScroll: true });
      if (trigger.matches(':focus-visible')) {
        const bounds = trigger.getBoundingClientRect();
        const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        if (bounds.top < offset || bounds.bottom > window.innerHeight) {
          trigger.scrollIntoView({ block: 'nearest' });
        }
      }
      return;
    }

    this.toggleFeature();
  }

  private toggleFeature(): void {
    const card: HTMLElement = this.card.nativeElement;
    const sheet = this.sheet().nativeElement;
    const poster = this.poster().nativeElement;
    const before = poster.getBoundingClientRect();
    const frame = card.getBoundingClientRect();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // A second click reverses from the artwork's current position.
    card.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    this.expanded.update(open => !open);
    this.changeDetector.detectChanges();
    const trigger = this.trigger().nativeElement;
    trigger.focus({ preventScroll: true });

    const next = card.getBoundingClientRect();
    const after = poster.getBoundingClientRect();
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const available = window.innerHeight - offset - parseFloat(getComputedStyle(card).scrollMarginTop);
    const behavior = reduced ? 'instant' : 'smooth';
    if (trigger.matches(':focus-visible') && next.height > available) {
      trigger.scrollIntoView({ block: 'nearest', behavior });
    } else if (next.top < offset || next.bottom > window.innerHeight) {
      card.scrollIntoView({ block: 'start', behavior });
    }
    if (reduced || !before.width) return;

    const duration = 570;
    const easing = 'cubic-bezier(.22,.78,.22,1)';
    // Resizing the frame lets the illustration keep its natural proportions.
    poster.animate([
      {
        left: (before.left - after.left) + 'px',
        top: (before.top - frame.top - after.top + next.top) + 'px',
        width: before.width + 'px',
        height: before.height + 'px',
      },
      { left: '0px', top: '0px', width: after.width + 'px', height: after.height + 'px' },
    ], { duration, easing });

    card.animate([{ height: frame.height + 'px' }, { height: next.height + 'px' }], { duration, easing });
    for (const child of Array.from(sheet.querySelectorAll('.copy > *, .stack'))) {
      child.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: duration * .6, delay: duration * .36, easing, fill: 'backwards',
      });
    }
  }
}
