// The four CV profiles, shared by the website and scripts/generate-pdf.ts.

import type { Language, LocalizedString, Profile } from '../types/resume';

export const PROFILES: Profile[] = ['ml', 'de', 'ds', 'edu'];

/** Part of the PDF file name for each profile. */
export const PROFILE_FILE_NAMES: Record<Profile, string> = {
  ml: 'MLEngineer',
  de: 'DataEngineer',
  ds: 'DataScientist',
  edu: 'TechnicalInstructor',
};

/** Short name shown on the profile switcher. */
export const PROFILE_LABELS: Record<Profile, LocalizedString> = {
  ml: { es: 'ML Engineer', en: 'ML Engineer' },
  de: { es: 'Data Engineer', en: 'Data Engineer' },
  ds: { es: 'Data Scientist', en: 'Data Scientist' },
  edu: { es: 'Formación', en: 'Training' },
};

export function cvFileName(profile: Profile, lang: Language): string {
  return `CV_Daniel_Carvajal_${PROFILE_FILE_NAMES[profile]}_${lang.toUpperCase()}.pdf`;
}

export function isProfile(value: unknown): value is Profile {
  return typeof value === 'string' && (PROFILES as string[]).includes(value);
}
