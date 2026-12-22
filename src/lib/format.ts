// Helpers shared by the website and scripts/generate-pdf.ts.
// Kept free of React and of the '@/' alias so the PDF script can import it with tsx.

import type { Language, LocalizedString } from '../types/resume';

/** Picks the string for the language, falling back to Spanish. */
export function t(value: LocalizedString | undefined, lang: Language): string {
  if (!value) return '';
  return value[lang] || value.es || '';
}

/**
 * Parses "YYYY", "YYYY-MM" or "YYYY-MM-DD" as a local calendar month.
 * `new Date("2023-04")` is read as UTC midnight, which shows as March in
 * Colombia (UTC-5); building the date from its parts avoids that shift.
 */
export function parseMonth(value: string): { year: number; month: number | null } {
  const [year, month] = value.split('-').map(Number);
  return { year, month: Number.isFinite(month) ? month : null };
}

export function formatDate(value: string | null, lang: Language): string {
  if (!value) return lang === 'es' ? 'actual' : 'present';
  const { year, month } = parseMonth(value);
  if (month === null) return String(year);
  return new Date(year, month - 1, 1).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'short',
  });
}

export function formatRange(start: string, end: string | null, lang: Language): string {
  return `${formatDate(start, lang)} – ${formatDate(end, lang)}`;
}

/** "2018–2022", or "2023–actual" for an open range. */
export function yearRange(start: string, end: string | null, lang: Language): string {
  const from = parseMonth(start).year;
  if (!end) return `${from}–${lang === 'es' ? 'actual' : 'present'}`;
  const to = parseMonth(end).year;
  return from === to ? String(from) : `${from}–${to}`;
}

/** Whole months between two "YYYY-MM" values; an open end means today. */
export function monthsBetween(start: string, end: string | null, today = new Date()): number {
  const a = parseMonth(start);
  const b = end ? parseMonth(end) : { year: today.getFullYear(), month: today.getMonth() + 1 };
  return (b.year - a.year) * 12 + ((b.month ?? 1) - (a.month ?? 1));
}

export function formatDuration(start: string, end: string | null, lang: Language): string {
  // Cuenta el mes de inicio y el de fin, igual que LinkedIn (may 2022 – abr 2023 = 1 año).
  const months = Math.max(1, monthsBetween(start, end) + 1);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const y = lang === 'es' ? (years === 1 ? 'año' : 'años') : years === 1 ? 'yr' : 'yrs';
  const m = lang === 'es' ? (rest === 1 ? 'mes' : 'meses') : rest === 1 ? 'mo' : 'mos';
  if (years && rest) return `${years} ${y} ${rest} ${m}`;
  if (years) return `${years} ${y}`;
  return `${rest} ${m}`;
}

/** Whole years since the earliest job that appears in the PDFs. */
export function yearsOfExperience(jobs: { startDate: string; showInPdf?: boolean }[]): number {
  const first = jobs
    .filter((job) => job.showInPdf !== false)
    .map((job) => job.startDate)
    .sort()[0];
  return first ? Math.floor(monthsBetween(first, null) / 12) : 0;
}

/** "Ultracom (cliente: Bancolombia)" is stored in Spanish; English reads "(client: Bancolombia)". */
export function companyName(company: string, lang: Language): string {
  return lang === 'en' ? company.replace('(cliente: ', '(client: ') : company;
}
