import type { Language, Profile } from '@/types/resume';

/**
 * One static page per profile and language. Shared by the website, the build
 * step that writes a page per route, and the PDFs (each links to its page).
 *
 *   ML Engineer      /                   /en/
 *   Data Scientist   /data-scientist/    /en/data-scientist/
 *   Data Engineer    /data-engineer/     /en/data-engineer/
 *   Training         /formacion/         /en/training/      (not linked anywhere)
 */
export const SITE_URL = 'https://daielchom.github.io';

const SLUGS: Record<Profile, Record<Language, string>> = {
  ml: { es: '', en: '' },
  ds: { es: 'data-scientist', en: 'data-scientist' },
  de: { es: 'data-engineer', en: 'data-engineer' },
  edu: { es: 'formacion', en: 'training' },
};

/** The page title after the name, per profile. */
export const PAGE_ROLES: Record<Profile, Record<Language, string>> = {
  ml: { es: 'Machine Learning Engineer', en: 'Machine Learning Engineer' },
  ds: { es: 'Data Scientist', en: 'Data Scientist' },
  de: { es: 'Data Engineer', en: 'Data Engineer' },
  edu: { es: 'Formación en datos e IA', en: 'Data and AI training' },
};

export interface Route {
  profile: Profile;
  lang: Language;
}

/** Every page the build writes. */
export const ROUTES: Route[] = (['ml', 'ds', 'de', 'edu'] as Profile[]).flatMap((profile) =>
  (['es', 'en'] as Language[]).map((lang) => ({ profile, lang }))
);

/** The path of a page, always with a trailing slash: "/", "/en/data-scientist/". */
export function pathFor(profile: Profile, lang: Language): string {
  const parts = [lang === 'en' ? 'en' : '', SLUGS[profile][lang]].filter(Boolean);
  return parts.length ? `/${parts.join('/')}/` : '/';
}

export function urlFor(profile: Profile, lang: Language): string {
  return `${SITE_URL}${pathFor(profile, lang)}`;
}

export function pageTitle(profile: Profile, lang: Language): string {
  return `Daniel C. Patiño | ${PAGE_ROLES[profile][lang]}`;
}

/** Reads the page from a path. Unknown paths fall back to the ML page. */
export function routeFromPath(pathname: string): Route {
  const segments = pathname.split('/').filter(Boolean);
  const lang: Language = segments[0] === 'en' ? 'en' : 'es';
  const slug = (lang === 'en' ? segments[1] : segments[0]) ?? '';
  const profile = (Object.keys(SLUGS) as Profile[]).find((p) => SLUGS[p][lang] === slug || SLUGS[p].es === slug || SLUGS[p].en === slug);
  return { profile: profile ?? 'ml', lang };
}

/** Old links used ?perfil=de&lang=en. Returns the new path for them, or null. */
export function legacyRedirect(search: string, current: Route): string | null {
  const params = new URLSearchParams(search);
  const perfil = params.get('perfil');
  const lang = params.get('lang');
  if (!perfil && !lang) return null;
  const profile = (['ml', 'ds', 'de', 'edu'] as Profile[]).includes(perfil as Profile) ? (perfil as Profile) : current.profile;
  const language: Language = lang === 'en' || lang === 'es' ? lang : current.lang;
  return pathFor(profile, language);
}
