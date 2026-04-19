import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, forkJoin, map, tap } from 'rxjs';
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

/**
 * Loads all JSON content from /assets/content at app bootstrap.
 * Every section component reads its slice from here via signals.
 *
 * Adding a new content file:
 *   1. Add the interface to content.model.ts
 *   2. Add a signal + a load entry below
 *   3. Inject ContentService in the consumer and read .<name>()
 */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly base = 'assets/content';

  readonly profile = signal<ProfileContent | null>(null);
  readonly hero = signal<HeroContent | null>(null);
  readonly nav = signal<NavContent | null>(null);
  readonly about = signal<AboutContent | null>(null);
  readonly experience = signal<ExperienceContent | null>(null);
  readonly projects = signal<ProjectsContent | null>(null);
  readonly contact = signal<ContactContent | null>(null);
  readonly social = signal<SocialContent | null>(null);
  readonly meta = signal<MetaContent | null>(null);

  readonly isLoaded = computed(() =>
    this.profile() !== null &&
    this.hero() !== null &&
    this.nav() !== null &&
    this.about() !== null &&
    this.experience() !== null &&
    this.projects() !== null &&
    this.contact() !== null &&
    this.social() !== null &&
    this.meta() !== null,
  );

  load(): Observable<void> {
    return forkJoin({
      profile: this.http.get<ProfileContent>(`${this.base}/profile.json`),
      hero: this.http.get<HeroContent>(`${this.base}/hero.json`),
      nav: this.http.get<NavContent>(`${this.base}/nav.json`),
      about: this.http.get<AboutContent>(`${this.base}/about.json`),
      experience: this.http.get<ExperienceContent>(`${this.base}/experience.json`),
      projects: this.http.get<ProjectsContent>(`${this.base}/projects.json`),
      contact: this.http.get<ContactContent>(`${this.base}/contact.json`),
      social: this.http.get<SocialContent>(`${this.base}/social.json`),
      meta: this.http.get<MetaContent>(`${this.base}/meta.json`),
    }).pipe(
      tap(data => {
        this.profile.set(data.profile);
        this.hero.set(data.hero);
        this.nav.set(data.nav);
        this.about.set(data.about);
        this.experience.set(data.experience);
        this.projects.set(data.projects);
        this.contact.set(data.contact);
        this.social.set(data.social);
        this.meta.set(data.meta);
      }),
      map(() => void 0),
    );
  }
}
