import { inject } from '@angular/core';
import { Router, Scroll, ViewTransitionInfo } from '@angular/router';
import { filter, takeUntil } from 'rxjs';
import { fadePage } from './page-fade';

export function transitionStudy({ transition, from, to }: ViewTransitionInfo): void {
  const router = inject(Router);
  const navigation = router.currentNavigation();
  const opening = to.firstChild?.paramMap.get('id');
  const closing = from.firstChild?.paramMap.get('id');
  if (!navigation || opening === closing || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // On history traversal the home entry identifies the card, in either direction.
  const entry = opening && navigation.trigger === 'popstate' ? navigation.previousNavigation : navigation;
  const linkId = 'study-link-' + (opening ?? closing);
  // Next project and primary navigation have no matching title to move.
  if ((opening && closing) || entry?.extras.state?.['studyCard'] !== linkId) {
    fadePage(transition, 'route');
    return;
  }

  // Capture the destination only after its filter, scroll position and focus have been restored.
  const markPage = () => markStudyPage(linkId, transition);
  markPage();
  router.events.pipe(
    filter(event => event instanceof Scroll && event.routerEvent.id === navigation.id),
    takeUntil(transition.finished),
  ).subscribe(markPage);
}

function markStudyPage(linkId: string, transition: ViewTransition): void {
  const element = document.getElementById('study-title') ?? document.getElementById(linkId);
  const article = element?.closest('article');
  const title = article?.querySelector('h1, h3');
  if (!article || !title) return;

  // A footer link or history entry can leave the heading far outside the viewport.
  // Only visible titles move. An unmatched title fades with the surrounding page.
  const bounds = title.getBoundingClientRect();
  const headerBottom = document.querySelector('app-site-header')?.getBoundingClientRect().bottom ?? 0;
  article.classList.add('study-source');
  if (bounds.bottom > headerBottom && bounds.top < window.innerHeight) title.classList.add('shared-title');
  transition.finished.then(() => {
    article.classList.remove('study-source');
    title.classList.remove('shared-title');
  });
}
