let activeFade: ViewTransition | undefined;

/** Keep the new fade active when a second click interrupts the previous one. */
export function fadePage(transition: ViewTransition, source: 'theme' | 'route'): void {
  const root = document.documentElement;
  activeFade = transition;
  root.dataset['fade'] = source;

  const clear = () => {
    if (activeFade !== transition) return;
    delete root.dataset['fade'];
    activeFade = undefined;
  };
  transition.finished.then(clear, clear);
}
