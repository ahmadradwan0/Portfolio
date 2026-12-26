import {
  AboutContent, ContactContent, ExperienceContent, HeroContent, MetaContent,
  NavContent, ProfileContent, ProjectsContent, SocialContent,
} from './content.model';

export function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function optionalText(value: unknown): boolean {
  return value == null || typeof value === 'string';
}

function strings(values: unknown): boolean {
  return Array.isArray(values) && values.every(value => typeof value === 'string');
}

// Check the structures used by each section before handing them to its template.
export const contentChecks = {
  profile(data: ProfileContent) {
    const details = [data.email, data.location, data.yearsExperience, data.logo,
      data.resumePath, data.resumeLabel, data.copyright];
    return hasText(data.name) && details.every(optionalText);
  },

  nav(data: NavContent) {
    const labels = [data.label, data.skipLabel, data.openLabel, data.closeLabel,
      data.lightLabel, data.darkLabel, data.topLabel];
    return Array.isArray(data.items) && labels.every(hasText);
  },

  hero(data: HeroContent) {
    return hasText(data.headlineLine1) && optionalText(data.headlineLine2)
      && optionalText(data.availabilityBadge) && optionalText(data.image) && hasText(data.bio);
  },

  projects(data: ProjectsContent) {
    const labels = [data.allLabel, data.filtersLabel, data.emptyLabel, data.sourceLabel, data.demoLabel];
    const required = [data.sectionLabel, data.fallbackIcon, data.detailsLabel, data.closeLabel];
    if (!strings(labels) || !required.every(hasText)) return false;
    return Array.isArray(data.items) && data.items.every(item => {
      if (!item || !(hasText(item.id) || typeof item.id === 'number')) return false;
      const details = [item.image, item.icon, item.iconStyle, item.accent, item.github, item.demo];
      return [item.title, item.summary, item.description].every(hasText)
        && strings(item.categories ?? []) && strings(item.tech ?? []) && details.every(optionalText);
    });
  },

  about(data: AboutContent) {
    return hasText(data.sectionLabel) && strings(data.paragraphs)
      && Array.isArray(data.facts) && Array.isArray(data.tabs);
  },

  experience(data: ExperienceContent) {
    return hasText(data.sectionLabel) && hasText(data.responsibilitiesLabel)
      && Array.isArray(data.jobs) && data.jobs.every(job =>
        hasText(job?.title) && hasText(job.company) && strings(job.bullets)
        && optionalText(job.location) && optionalText(job.type) && optionalText(job.period),
      );
  },

  contact(data: ContactContent) {
    return [data.sectionLabel, data.description, data.emailLabel, data.copyLabel,
      data.copiedLabel, data.copyError].every(hasText);
  },

  social(data: SocialContent) {
    return Array.isArray(data.links);
  },

  meta(data: MetaContent) {
    return [data.title, data.description, data.url, data.ogImage].every(hasText);
  },
};

export function formEndpoint(data: ContactContent): string | null {
  const url = data.formspreeUrl;
  if (!hasText(url) || !/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+\/?$/.test(url.trim())) return null;
  if (![data.formTitle, data.submitLabel, data.sendingLabel, data.successMessage,
    data.sendAnotherLabel, data.sendError].every(hasText)) return null;
  const fields = data.formFields;
  if (!Array.isArray(fields) || !fields.length) return null;
  const valid = fields.every(field => hasText(field?.name) && hasText(field.label)
    && ['text', 'email', 'textarea'].includes(field.type) && optionalText(field.placeholder)
    && (field.rows == null || (Number.isInteger(field.rows) && field.rows > 0)));
  return valid ? url.trim() : null;
}
