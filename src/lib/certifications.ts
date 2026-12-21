import type { Certification, CertificationKind, Profile } from '@/types/resume';

/**
 * The certification standard, shared by the web and the PDFs.
 * The rules themselves are written at the top of the certifications block in resume.yaml.
 */

/** A vendor exam comes before a multi-course program, which comes before a single course. */
const KIND_RANK: Record<CertificationKind, number> = { certification: 0, program: 1, course: 2 };

/** The most PDF lines a profile gets. */
export const MAX_PDF_CERTIFICATIONS = 4;

/** Strongest kind first, then most recent. */
export function sortCertifications(list: Certification[]): Certification[] {
  return [...list].sort(
    (a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind] || b.date.localeCompare(a.date)
  );
}

/** What the web shows for a profile: not hidden, and listed for it (no profiles = every profile). */
export function webCertifications(list: Certification[], profile: Profile): Certification[] {
  return sortCertifications(
    list.filter((c) => !c.hidden && (!c.profiles || c.profiles.includes(profile)))
  );
}

/** What a profile's PDF shows: only the ones picked for it, at most four. */
export function pdfCertifications(list: Certification[], profile: Profile): Certification[] {
  return sortCertifications(list.filter((c) => !c.hidden && c.pdf?.includes(profile)));
}
