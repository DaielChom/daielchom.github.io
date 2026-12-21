/**
 * Writes one static page per profile and language after `vite build`.
 *
 * GitHub Pages has no rewrites, so /data-scientist/ needs its own index.html.
 * Each copy gets its own <html lang>, title, description, canonical URL, Open
 * Graph tags and hreflang links to the same page in the other language. The app
 * reads the path at runtime and shows only that profile.
 */
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { ROUTES, pageTitle, pathFor, urlFor, type Route } from '../src/lib/routes';
import type { TitlesData } from '../src/types/resume';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const titles = JSON.parse(fs.readFileSync(path.join(root, 'public/data/titles.json'), 'utf8')) as TitlesData;

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Replaces the content of one tag, and fails loudly if index.html no longer has it. */
function setTag(html: string, pattern: RegExp, replacement: string, what: string): string {
  if (!pattern.test(html)) throw new Error(`index.html has no ${what}; update scripts/build-routes.ts`);
  return html.replace(pattern, replacement);
}

function render({ profile, lang }: Route): string {
  const title = escape(pageTitle(profile, lang));
  const description = escape(titles.taglines[profile][lang]);
  const url = urlFor(profile, lang);
  const other = lang === 'es' ? 'en' : 'es';

  let html = template;
  html = setTag(html, /<html lang="[^"]*"/, `<html lang="${lang}"`, '<html lang>');
  html = setTag(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, '<title>');
  html = setTag(html, /<meta name="description" content="[^"]*"/, `<meta name="description" content="${description}"`, 'meta description');
  html = setTag(html, /<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`, 'canonical link');
  html = setTag(html, /<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${title}"`, 'og:title');
  html = setTag(html, /<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${description}"`, 'og:description');
  html = setTag(html, /<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${url}"`, 'og:url');

  const alternates = [
    `<meta property="og:locale" content="${lang === 'es' ? 'es_CO' : 'en_US'}" />`,
    `<link rel="alternate" hreflang="${lang}" href="${url}" />`,
    `<link rel="alternate" hreflang="${other}" href="${urlFor(profile, other)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${urlFor(profile, 'es')}" />`,
  ];
  // The training pages are shared by hand, never found by search.
  if (profile === 'edu') alternates.push('<meta name="robots" content="noindex" />');
  return html.replace('</head>', `    ${alternates.join('\n    ')}\n  </head>`);
}

for (const route of ROUTES) {
  const target = path.join(dist, pathFor(route.profile, route.lang), 'index.html');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, render(route));
  console.log(`  ✓ ${pathFor(route.profile, route.lang)}`);
}

// Unknown paths on GitHub Pages: the app falls back to the ML page.
fs.writeFileSync(path.join(dist, '404.html'), render({ profile: 'ml', lang: 'es' }));
console.log('  ✓ 404.html');
