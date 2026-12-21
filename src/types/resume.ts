import { webCertifications } from '../lib/certifications';

// =============================================================================
// Types for Resume Data
// =============================================================================

export type Language = 'es' | 'en';
/** ml/de/ds = CV técnico; edu = CV corto para talleres / formación (PDF) */
export type Profile = 'ml' | 'de' | 'ds' | 'edu';

export interface LocalizedString {
  es: string;
  en: string;
}

// Estructura para datos que varían por perfil (edu opcional en experiencia)
export interface ProfiledLocalizedString {
  ml: LocalizedString;
  de: LocalizedString;
  ds: LocalizedString;
  edu?: LocalizedString;
}

export interface ProfiledHighlights {
  ml: { es: string[]; en: string[] };
  de: { es: string[]; en: string[] };
  ds: { es: string[]; en: string[] };
  edu?: { es: string[]; en: string[] };
}

export interface Meta {
  version: string;
  lastUpdated: string;
  profiles?: Profile[];
}

export interface PersonalLinks {
  website?: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
  telegram?: string;
  instagram?: string;
  deviantart?: string;
}

export interface PersonalLocation {
  city: string;
  state: string;
  country: string;
}

export interface Personal {
  name: string;
  photo: string;
  email: string;
  phone: string;
  location: PersonalLocation;
  links: PersonalLinks;
}

// Summary with short (per profile) and full (shared)
export interface SummaryRaw {
  short: ProfiledLocalizedString;
  full: LocalizedString;
}

// Experience con perfiles
export interface Experience {
  company: string;
  location: string;
  title: ProfiledLocalizedString;
  startDate: string;
  endDate: string | null;
  highlights: ProfiledHighlights;
  keywords: string[];
  showInPdf?: boolean;
}

export interface Education {
  institution: string;
  location: string;
  degree: LocalizedString;
  field: LocalizedString;
  startDate: string;
  endDate: string | null;
  highlights?: {
    es: string[];
    en: string[];
  };
  certificate: string | null;
  /** Kept as a record only: shown nowhere. */
  hidden?: boolean;
}

/** certification = vendor exam; program = several graded courses; course = a single course. */
export type CertificationKind = 'certification' | 'program' | 'course';

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  kind: CertificationKind;
  certificate: string | null;
  description?: LocalizedString;
  /** Web profiles that list it; none = every profile. */
  profiles?: Profile[];
  /** PDF profiles that list it (at most four per profile). */
  pdf?: Profile[];
  /** Kept as a record only: shown nowhere. */
  hidden?: boolean;
}

export interface LanguageSkill {
  name: LocalizedString;
  level: LocalizedString;
  certificate?: string | null;
  score?: string;
}

export interface SkillCategory {
  name: LocalizedString;
  items: string[];
  priority?: number;
  profiles?: Profile[];
  showInPdf?: boolean;
}

export interface Skills {
  categories: SkillCategory[];
}

export interface Volunteer {
  organization: string;
  fullName: string;
  role: LocalizedString;
  startDate: string;
  endDate: string;
  description: LocalizedString;
  showInPdf?: boolean;
}

export interface Publication {
  title: string;
  journal: string;
  year: number;
  doi: string;
  description: LocalizedString;
  profiles?: Profile[];
}

/** A personal project, outside of work. */
export interface Project {
  name: LocalizedString;
  year: number;
  description: LocalizedString;
  highlights?: { es: string[]; en: string[] };
  tech: string[];
  link?: string;
  profiles?: Profile[];
}

/** One line of the "what I do" poster list on the website. */
export interface Capability {
  name: LocalizedString;
  detail: string;
  profiles?: Profile[];
}

// Titles data from titles.json (incluye edu para PDF instructivo)
export interface TitlesData {
  titles: ProfiledLocalizedString & { edu: LocalizedString };
  /** One sentence under the name on the website, per profile. */
  taglines: Record<Profile, LocalizedString>;
  descriptions: {
    ml: string;
    de: string;
    ds: string;
    edu: string;
  };
}

// Raw data as it comes from YAML (title and short summary are now in titles.json)
export interface ResumeDataRaw {
  meta: Meta;
  personal: Personal;
  summary: SummaryRaw;
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  languages: LanguageSkill[];
  skills: Skills;
  publications: Publication[];
  projects?: Project[];
  capabilities?: Capability[];
  volunteer: Volunteer[];
}

// Normalized data for components (using a specific profile)
export interface ResumeData {
  profile: Profile;
  meta: Meta;
  personal: Personal;
  title: LocalizedString;
  tagline: LocalizedString;
  summary: {
    short: LocalizedString;
    full: LocalizedString;
  };
  experience: NormalizedExperience[];
  education: Education[];
  certifications: Certification[];
  languages: LanguageSkill[];
  skills: Skills;
  publications: Publication[];
  capabilities: Capability[];
  projects: Project[];
  volunteer: Volunteer[];
}

export interface NormalizedExperience {
  company: string;
  location: string;
  title: LocalizedString;
  startDate: string;
  endDate: string | null;
  highlights: { es: string[]; en: string[] };
  keywords: string[];
  showInPdf?: boolean;
}

// =============================================================================
// Helper function to normalize data for a specific profile
// =============================================================================
function pickTitleForProfile(
  exp: Experience,
  profile: Profile
): LocalizedString {
  if (profile === 'edu' && exp.title?.edu) return exp.title.edu;
  if (profile === 'edu') return exp.title.ml;
  return exp.title?.[profile] ?? exp.title.ml;
}

function pickHighlightsForProfile(
  exp: Experience,
  profile: Profile
): { es: string[]; en: string[] } {
  if (profile === 'edu' && exp.highlights?.edu) return exp.highlights.edu;
  if (profile === 'edu') return exp.highlights.ml;
  return exp.highlights?.[profile] ?? exp.highlights.ml;
}

export function normalizeResumeData(
  raw: ResumeDataRaw, 
  titles: TitlesData, 
  profile: Profile = 'ml'
): ResumeData {
  const shortByProfile = raw.summary?.short;
  const shortSummary =
    profile === 'edu'
      ? shortByProfile?.edu ?? shortByProfile?.ml ?? { es: '', en: '' }
      : shortByProfile?.[profile] ?? shortByProfile?.ml ?? { es: '', en: '' };

  return {
    profile,
    meta: raw.meta,
    personal: raw.personal,
    title: titles.titles[profile],
    tagline: titles.taglines?.[profile] ?? titles.titles[profile],
    summary: {
      // Short summary comes from resume.yaml (per profile)
      short: shortSummary,
      // Full summary comes from resume.yaml (same for all profiles)
      full: raw.summary?.full || { es: '', en: '' },
    },
    experience: (raw.experience || []).map((exp) => ({
      company: exp.company,
      location: exp.location,
      title: pickTitleForProfile(exp, profile),
      startDate: exp.startDate,
      endDate: exp.endDate,
      highlights: pickHighlightsForProfile(exp, profile),
      keywords: exp.keywords || [],
      showInPdf: exp.showInPdf,
    })),
    projects: (raw.projects || []).filter((p) => !p.profiles || p.profiles.includes(profile)),
    education: (raw.education || []).filter((edu) => !edu.hidden),
    certifications: webCertifications(raw.certifications || [], profile),
    languages: raw.languages || [],
    skills: {
      categories: (raw.skills?.categories || []).filter(
        (cat) => !cat.profiles || cat.profiles.includes(profile)
      ),
    },
    publications: (raw.publications || []).filter(
      (pub) => !pub.profiles || pub.profiles.includes(profile)
    ),
    capabilities: (raw.capabilities || []).filter(
      (cap) => !cap.profiles || cap.profiles.includes(profile)
    ),
    volunteer: raw.volunteer || [],
  };
}

// =============================================================================
// Interface copy (public/data/labels.yaml)
// =============================================================================

type Copy<K extends string> = Record<K, LocalizedString>;

export interface Labels {
  nav: Copy<'experience' | 'capabilities' | 'about' | 'contact' | 'skip'>;
  hero: Copy<'viewAs' | 'download' | 'switchLanguage' | 'switchLanguageName'>;
  intro: Copy<'title' | 'statement' | 'photoAlt' | 'more'>;
  experience: Copy<'title' | 'heading' | 'details' | 'more' | 'less' | 'tools'>;
  capabilities: Copy<'title' | 'note'>;
  projects: Copy<'title' | 'note' | 'code'>;
  shift: Copy<'title' | 'beforeTab' | 'afterTab' | 'beforeBody' | 'afterBody' | 'beforeAlt' | 'afterAlt'>;
  about: Copy<
    | 'title'
    | 'base'
    | 'years'
    | 'languages'
    | 'education'
    | 'certifications'
    | 'publication'
    | 'viewCertificate'
    | 'records'
    | 'remote'
  >;
  contact: Copy<'title' | 'sentence' | 'question' | 'write' | 'badge'>;
  footer: Copy<'navigation' | 'social' | 'cv' | 'photos' | 'updated' | 'top'>;
}
