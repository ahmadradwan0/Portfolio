import { ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { routes } from './app.routes';
import { ContentService } from './core/services/content.service';
import { transitionStudy } from './core/study-transition';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling(),
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: transitionStudy }),
    ),
    provideHttpClient(withFetch()),
    provideAppInitializer(() => {
      const content = inject(ContentService);
      return firstValueFrom(content.load());
    }),
  ],
};
