import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router, Routes } from '@angular/router';
import { CaseStudy } from './core/models/case-study.model';
import { ContentService } from './core/services/content.service';
import { HomeComponent } from './home/home.component';

const resolveStudy: ResolveFn<CaseStudy> = route => {
  const content = inject(ContentService);
  const study = content.studyFor(route.paramMap.get('id') ?? '');
  if (study) return study;

  const home = inject(Router).parseUrl(content.projects() ? '/#projects' : '/');
  return new RedirectCommand(home, { replaceUrl: true });
};

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomeComponent },
  { path: 'projects', pathMatch: 'full', redirectTo: '/#projects' },
  {
    path: 'projects/:id',
    loadComponent: () => import('./sections/case-study/case-study.component').then(m => m.CaseStudyComponent),
    resolve: { study: resolveStudy },
  },
  { path: '**', redirectTo: '/' },
];
