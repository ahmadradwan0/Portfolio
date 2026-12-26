import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Observable, catchError, forkJoin, map, of, tap } from 'rxjs';
import { validCaseStudies, validCaseStudy } from '../models/case-study-checks';
import { CaseStudiesContent, CaseStudy } from '../models/case-study.model';
import { contentChecks, formEndpoint } from '../models/content-checks';
import {
  AboutContent,
  ContactContent,
  ExperienceContent,
  HeroContent,
  MetaContent,
  NavContent,
  ProfileContent,
  ProjectsContent,
  SocialContent,
} from '../models/content.model';

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly tags = inject(Meta);
  private readonly base = 'assets/content';
  private homeMeta: MetaContent | null = null;

  readonly profile = signal<ProfileContent | null>(null);
  readonly hero = signal<HeroContent | null>(null);
  readonly nav = signal<NavContent | null>(null);
  readonly about = signal<AboutContent | null>(null);
  readonly experience = signal<ExperienceContent | null>(null);
  readonly projects = signal<ProjectsContent | null>(null);
  readonly caseStudies = signal<CaseStudiesContent | null>(null);
  readonly contact = signal<ContactContent | null>(null);
  readonly social = signal<SocialContent | null>(null);
  readonly email = computed(() => this.profile()?.email?.trim() ?? '');
  readonly formUrl = computed(() => {
    const contact = this.contact();
    return contact ? formEndpoint(contact) : null;
  });
  readonly topAnchor = computed(() => this.hero() ? 'main' : 'content');

  projectById(id: string) {
    return this.projects()?.items.find(project => String(project.id) === id);
  }

  studyFor(id: string | number) {
    return this.caseStudies()?.items.find(study => study.id === String(id));
  }

  hasSection(id: string): boolean {
    switch (id) {
      case 'main': return !!this.hero();
      case 'projects': return !!this.projects();
      case 'about': return !!this.about();
      case 'work': return !!this.experience()?.jobs.length;
      case 'contact': return !!this.email() || !!this.formUrl();
      default: return false;
    }
  }

  load(): Observable<void> {
    return forkJoin({
      profile: this.read('profile', contentChecks.profile),
      hero: this.read('hero', contentChecks.hero),
      nav: this.read('nav', contentChecks.nav),
      about: this.read('about', contentChecks.about),
      experience: this.read('experience', contentChecks.experience),
      projects: this.read('projects', contentChecks.projects),
      caseStudies: this.read('case-studies', validCaseStudies),
      contact: this.read('contact', contentChecks.contact),
      social: this.read('social', contentChecks.social),
      meta: this.read('meta', contentChecks.meta),
    }).pipe(
      tap(data => {
        this.profile.set(data.profile);
        this.hero.set(data.hero);
        this.nav.set(data.nav);
        this.about.set(data.about);
        this.experience.set(data.experience);
        this.projects.set(data.projects);
        const studies = data.caseStudies;
        this.caseStudies.set(studies && {
          ...studies,
          items: studies.items.filter(study => validCaseStudy(study) && this.projectById(study.id)),
        });
        this.contact.set(data.contact);
        this.social.set(data.social);
        this.homeMeta = data.meta;
        this.applyMetadata();
      }),
      map(() => void 0),
    );
  }

  // Catch errors per file so forkJoin still delivers the other sections.
  private read<T>(name: string, valid: (data: T) => boolean): Observable<T | null> {
    const path = `${this.base}/${name}.json`;
    return this.http.get<T>(path, { timeout: 10_000 }).pipe(
      map(data => {
        if (!data || !valid(data)) throw new Error('Invalid content structure');
        return data;
      }),
      catchError(error => {
        console.warn(`Skipping ${path}`, error);
        return of(null);
      }),
    );
  }

  applyMetadata(study?: CaseStudy): void {
    const home = this.homeMeta;
    const project = study && this.projectById(study.id);
    const siteTitle = home?.title || this.profile()?.name || '';
    const title = project ? `${project.title} — ${this.profile()?.name || siteTitle}` : siteTitle;
    const description = study?.intro ?? home?.description ?? '';
    this.document.title = title;
    this.tags.updateTag({ name: 'description', content: description });
    this.tags.updateTag({ property: 'og:title', content: title });
    this.tags.updateTag({ property: 'og:description', content: description });

    // A bad URL in an edited content file should not stop the page from loading.
    let canonical: URL;
    let image: URL;
    try {
      const site = new URL(home?.url || this.document.baseURI);
      canonical = study ? new URL('/projects/' + encodeURIComponent(study.id), site) : site;
      image = new URL(home?.ogImage || '', site);
    } catch {
      return;
    }

    this.tags.updateTag({ property: 'og:url', content: canonical.href });
    if (home?.ogImage) this.tags.updateTag({ property: 'og:image', content: image.href });
    const head = this.document.head;
    const link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]') ?? this.document.createElement('link');
    link.rel = 'canonical';
    link.href = canonical.href;
    if (!link.isConnected) head.append(link);
  }
}
