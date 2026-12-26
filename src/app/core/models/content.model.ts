/** Editable content contracts for the JSON files loaded by ContentService. */
type IconStyle = 'solid' | 'brands' | 'regular';

export interface ProfileContent {
  name: string;
  location: string;
  yearsExperience: string;
  email: string;
  logo: string;
  copyright?: string;
  resumePath?: string;
  resumeLabel: string;
}

export interface HeroCta {
  label: string;
  href: string;
}

export interface HeroContent {
  availabilityBadge: string;
  headlineLine1: string;
  headlineLine2: string;
  headlineCaret?: boolean;
  bio: string;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  image: string;
  motion?: 'circuit';
  asciiSpeed?: number;
  pulseLabel?: string;
}

export interface NavItem {
  id: string;
  label: string;
}

export interface NavContent {
  items: NavItem[];
  label: string;
  skipLabel: string;
  openLabel: string;
  closeLabel: string;
  lightLabel: string;
  darkLabel: string;
  topLabel: string;
}

export interface SkillItem {
  name: string;
  icon: string;
  iconStyle: IconStyle;
}

export interface EducationItem {
  title: string;
  institution: string;
  period: string;
}

export interface CertificationItem {
  title: string;
  status: string;
}

export interface AboutContent {
  sectionLabel: string;
  jsonView?: {
    switchLabel: string;
    bioLabel: string;
    jsonLabel: string;
    fileName: string;
    fields: Record<string, string | string[]>;
  };
  paragraphs: string[];
  facts: {
    field: 'location' | 'yearsExperience';
    text: string;
    icon: string;
    iconStyle: IconStyle;
  }[];
  topicsLabel: string;
  tabs: { key: 'skills' | 'education' | 'certifications'; label: string }[];
  skills: SkillItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
}

export interface JobItem {
  title: string;
  company: string;
  location: string;
  period: string;
  type: string;
  bullets: string[];
  sample?: { label: string; href: string };
}

export interface ExperienceContent {
  sectionLabel: string;
  responsibilitiesLabel: string;
  jobs: JobItem[];
}

export interface ProjectDetail {
  title: string;
  description: string;
}

export interface ProjectItem {
  id: number | string;
  title: string;
  categories?: string[];
  summary: string;
  description: string;
  steps?: ProjectDetail[];
  overview?: string;
  features?: string;
  panelColors?: string[];
  tech?: string[];
  image?: string;
  featuredImage?: string;
  motion?: 'live';
  icon?: string;
  iconStyle?: IconStyle;
  accent?: string;
  github?: string;
  demo?: string;
}

export interface ProjectFeature {
  id: ProjectItem['id'];
  label: string;
}

export interface ProjectsContent {
  sectionLabel: string;
  filtersLabel: string;
  allLabel: string;
  emptyLabel: string;
  detailsLabel: string;
  closeLabel: string;
  overviewLabel?: string;
  featuresLabel?: string;
  sourceLabel: string;
  demoLabel: string;
  fallbackIcon: string;
  featured?: ProjectFeature;
  items: ProjectItem[];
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
  sectionLabel: string;
  description: string;
  emailLabel: string;
  copyLabel: string;
  copiedLabel: string;
  copyError: string;
  formspreeUrl: string;
  formTitle: string;
  formFields: ContactFormField[];
  submitLabel: string;
  sendingLabel: string;
  successMessage: string;
  sendAnotherLabel: string;
  sendError: string;
}

export interface SocialLink {
  key: string;
  label: string;
  href: string;
  icon: string;
  iconStyle: IconStyle;
  inHeader?: boolean;
  inContact?: boolean;
}

export interface SocialContent {
  links: SocialLink[];
}

export interface MetaContent {
  title: string;
  description: string;
  url: string;
  ogImage: string;
}
