/**
 * Typed shapes for all content JSON files under /assets/content.
 * Every field that maps to text or a link on the site belongs in JSON
 * so content changes never require touching TS/HTML.
 */

/* ---------- profile.json ---------- */
export interface ProfileContent {
  logo: string;
  name: string;
  firstName: string;
  lastName: string;
  title: string;
  location: string;
  yearsExperience: string;
  email: string;
  phone: string;
  photo: string;
  aboutPhoto: string;
  resumePath: string;
}

/* ---------- hero.json ---------- */
export interface HeroCta {
  label: string;
  href: string;
  download?: boolean;
}

export interface HeroFloatBadge {
  title: string;
  subtitle: string;
}

export interface HeroStatBadge {
  value: string;
  label: string;
}

export interface HeroContent {
  availabilityBadge: string;
  typewriterRoles: string[];
  bio: string;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  openToWork: HeroFloatBadge;
  experienceBadge: HeroStatBadge;
  scrollHint: string;
}

/* ---------- nav.json ---------- */
export interface NavItem {
  id: string;
  icon: string;
  label: string;
}

export interface NavContent {
  items: NavItem[];
}

/* ---------- about.json ---------- */
export interface SkillItem {
  name: string;
  icon: string;
  iconStyle: 'solid' | 'brands' | 'regular';
  color: string;
}

export interface EducationItem {
  title: string;
  institution: string;
  period: string;
}

export interface CertificationItem {
  title: string;
  icon?: string;
  iconStyle?: 'solid' | 'brands' | 'regular';
  iconColor?: string;
  status: string;
  progress?: number;
  progressLabel?: string;
  highlight?: boolean;
}

export interface AboutContent {
  sectionNumber: string;
  sectionLabel: string;
  headlineLine1: string;
  headlineLine2: string;
  paragraphs: string[];
  tabs: string[];
  skills: SkillItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  statBadge: HeroStatBadge;
}

/* ---------- experience.json ---------- */
export interface JobItem {
  title: string;
  company: string;
  location: string;
  period: string;
  type: string;
  accent: string;
  bullets: string[];
}

export interface ExperienceContent {
  sectionNumber: string;
  sectionLabel: string;
  headlineLine1: string;
  headlineLine2: string;
  jobs: JobItem[];
}

/* ---------- projects.json ---------- */
export interface ProjectItem {
  id: number;
  title: string;
  category: string;
  description: string;
  image: string;
  tech: string[];
  github: string;
  demo: string;
  accent: string;
}

export interface ProjectFilter {
  key: string;
  label: string;
}

export interface ProjectsContent {
  sectionNumber: string;
  sectionLabel: string;
  headlineLine1: string;
  headlineLine2: string;
  filters: ProjectFilter[];
  items: ProjectItem[];
  githubCta: {
    label: string;
    href: string;
  };
}

/* ---------- contact.json ---------- */
export type ContactAction = 'copy' | 'open' | 'none';

export interface ContactItem {
  icon: string;
  iconStyle: 'solid' | 'brands' | 'regular';
  label: string;
  value: string;
  href?: string;
  action: ContactAction;
  color: 'accent' | 'accent2' | 'accent3';
}

export interface ContactFormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'textarea';
  placeholder: string;
  rows?: number;
  half?: boolean;
}

export interface ContactContent {
  sectionNumber: string;
  sectionLabel: string;
  headline: string[];
  headlineAccentIndex: number;
  description: string;
  formspreeUrl: string;
  formTitle: string;
  formFields: ContactFormField[];
  submitLabel: string;
  items: ContactItem[];
  copiedLabel: string;
}

/* ---------- social.json ---------- */
export interface SocialLink {
  key: string;
  label: string;
  href: string;
  icon: string;
  iconStyle: 'solid' | 'brands' | 'regular';
}

export interface SocialContent {
  links: SocialLink[];
}

/* ---------- meta.json ---------- */
export interface MetaContent {
  title: string;
  description: string;
  url: string;
  ogImage: string;
}
