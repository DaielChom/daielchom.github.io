/**
 * Checks the generated CVs: one PDF per profile and language, none longer than two pages.
 * Run after `npm run pdf:all`; CI fails the pull request if this fails.
 */
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { PROFILES, cvFileName } from '../src/lib/profiles';

const MAX_PAGES = 2;
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'cv');

/** Counts page objects; @react-pdf writes them uncompressed as "/Type /Page". */
function pageCount(file: string): number {
  const raw = fs.readFileSync(file).toString('latin1');
  return (raw.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}

let failed = false;
for (const profile of PROFILES) {
  for (const lang of ['es', 'en'] as const) {
    const name = cvFileName(profile, lang);
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) {
      console.error(`✗ falta ${name}`);
      failed = true;
      continue;
    }
    const pages = pageCount(file);
    const ok = pages >= 1 && pages <= MAX_PAGES;
    console.log(`${ok ? '✓' : '✗'} ${name}: ${pages} páginas`);
    if (!ok) failed = true;
  }
}

if (failed) {
  console.error(`Algún CV falta o pasa de ${MAX_PAGES} páginas.`);
  process.exit(1);
}
