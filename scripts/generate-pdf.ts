/**
 * Script to generate PDF CVs from YAML data
 * Generates 4 versions: 2 profiles (ml, de) x 2 languages (es, en)
 * Usage: npm run pdf:all
 */

import { renderToFile } from '@react-pdf/renderer';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';
import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
  Font,
} from '@react-pdf/renderer';

// Never split words with a hyphen: an ATS reading "Compos-er" or "Pro-tocol" misses the keyword.
Font.registerHyphenationCallback((word) => [word]);

// ESM equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =============================================================================
// Shared types and helpers (same code as the website)
// =============================================================================

import type { Language, LocalizedString, Profile, ResumeDataRaw, TitlesData } from '../src/types/resume';
import { companyName, formatDate, t } from '../src/lib/format';
import { MAX_PDF_CERTIFICATIONS, pdfCertifications } from '../src/lib/certifications';
import { PROFILES, PROFILE_FILE_NAMES, cvFileName } from '../src/lib/profiles';
import { urlFor } from '../src/lib/routes';

type ProfiledHighlights = ResumeDataRaw['experience'][number]['highlights'];

/** The PDF keeps to one dense page; these caps decide what fits. */
const MAX_SKILL_CATEGORIES = 5;

function summaryShortForProfile(
  short: ResumeDataRaw['summary']['short'],
  profile: Profile
): LocalizedString {
  return short[profile];
}

function jobHighlightsForProfile(
  highlights: ProfiledHighlights,
  profile: Profile,
  lang: Language
): string[] {
  return highlights[profile][lang];
}

function warnIfCut(what: string, total: number, max: number, profile: Profile) {
  if (total > max) {
    console.warn(`  ! ${profile}: ${total} ${what}, only the first ${max} fit in the PDF`);
  }
}

// =============================================================================
// PDF Styles (ATS-friendly)
// =============================================================================

/** Brand guide colours (docs/guia-de-marca.md), all AA on white at these sizes. */
const INK = '#2C3740'; // Tinta
const TEXT = '#3A4752';
const MUTED = '#4A5862';
const ACCENT = '#A8604F'; // Arcilla, accessible on white (4.72)
const RULE = '#C7D0D1'; // Niebla

/** react-pdf only embeds a bold face when the family names it: fontWeight alone stays regular. */
const BOLD = 'Helvetica-Bold';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    paddingTop: 36,
    paddingBottom: 40,
    paddingHorizontal: 42,
    backgroundColor: '#FFFFFF',
    color: TEXT,
  },
  header: {
    marginBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: ACCENT,
    borderBottomStyle: 'solid',
    paddingBottom: 12,
  },
  name: {
    fontFamily: BOLD,
    fontSize: 24,
    color: INK,
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  title: {
    fontSize: 13,
    color: ACCENT,
    marginBottom: 8,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    fontSize: 8.5,
    color: MUTED,
  },
  contactItem: {
    marginRight: 4,
  },
  contactSep: {
    marginRight: 4,
    color: RULE,
  },
  link: {
    color: INK,
    textDecoration: 'none',
    marginRight: 4,
  },
  section: {
    marginBottom: 13,
  },
  sectionTitle: {
    fontFamily: BOLD,
    fontSize: 10,
    color: INK,
    marginBottom: 7,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: RULE,
    borderBottomStyle: 'solid',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  summary: {
    fontSize: 9.5,
    lineHeight: 1.5,
    color: TEXT,
  },
  itemContainer: {
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  itemTitle: {
    fontFamily: BOLD,
    fontSize: 10.5,
    color: INK,
  },
  itemSubtitle: {
    fontSize: 9.5,
    color: ACCENT,
    marginTop: 1,
  },
  itemDate: {
    fontSize: 9,
    color: MUTED,
    textAlign: 'right',
  },
  bulletList: {
    marginTop: 3,
    paddingLeft: 2,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 2.5,
  },
  bullet: {
    width: 9,
    fontSize: 9,
    color: ACCENT,
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    lineHeight: 1.4,
    color: TEXT,
  },
  skillCategory: {
    marginBottom: 5,
  },
  skillCategoryTitle: {
    fontFamily: BOLD,
    fontSize: 9,
    color: INK,
    marginBottom: 1,
  },
  skillItem: {
    fontSize: 9,
    lineHeight: 1.35,
    color: TEXT,
  },
  twoColumn: {
    flexDirection: 'row',
  },
  column: {
    flex: 1,
    paddingRight: 12,
  },
  columnRight: {
    flex: 1,
    paddingLeft: 12,
  },
  languageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  languageName: {
    fontSize: 9.5,
    color: INK,
  },
  languageLevel: {
    fontSize: 9,
    color: MUTED,
  },
  publicationItem: {
    marginBottom: 6,
  },
  publicationTitle: {
    fontFamily: BOLD,
    fontSize: 9.5,
    color: INK,
  },
  publicationJournal: {
    fontSize: 9,
    color: MUTED,
  },
  projectText: {
    fontSize: 9,
    lineHeight: 1.4,
    color: TEXT,
    marginTop: 1,
  },
});

/** Links are printed as their address, not as "LinkedIn": an ATS or a printed page keeps the URL. */
function shortUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

// =============================================================================
// PDF Document Component
// =============================================================================

function createPdfDocument(
  data: ResumeDataRaw,
  titles: TitlesData,
  profile: Profile,
  lang: Language
) {
  const { personal, summary, experience, education, skills, languages, certifications, publications, projects } = data;

  // Get title for this profile
  const headerTitle = titles.titles[profile];

  // Filter data by profile and showInPdf
  const pdfExperience = experience.filter(e => e.showInPdf !== false && !e.hidden);
  const pdfEducation = education.filter(e => !e.hidden);
  
  // Certifications follow the standard in resume.yaml: picked per profile, strongest kind first
  const pdfCerts = pdfCertifications(certifications, profile);

  // Filter skills by profile and showInPdf
  const pdfSkills = skills.categories
    .filter(cat => 
      cat.showInPdf !== false &&
      (!cat.profiles || cat.profiles.includes(profile))
    )
    .sort((a, b) => (a.priority || 99) - (b.priority || 99));

  // Filter publications by profile
  warnIfCut('skill categories', pdfSkills.length, MAX_SKILL_CATEGORIES, profile);
  warnIfCut('certifications', pdfCerts.length, MAX_PDF_CERTIFICATIONS, profile);

  const pdfPublications = (publications || []).filter(pub =>
    !pub.profiles || pub.profiles.includes(profile)
  );

  const pdfProjects = (projects || []).filter((p) => !p.profiles || p.profiles.includes(profile));

  // No city: the country and time zone are what remote filters ask for.
  // Two rows (contact, then links) so a separator never ends a line on its own.
  const contactRow: { text: string; href?: string }[] = [
    { text: personal.email, href: `mailto:${personal.email}` },
    { text: personal.phone },
    { text: lang === 'es' ? 'Remoto o híbrido · Colombia (UTC-5)' : 'Remote (Americas) · Colombia (UTC-5)' },
  ];
  const linkRow: { text: string; href?: string }[] = [
    ...(personal.links.linkedin ? [{ text: shortUrl(personal.links.linkedin), href: personal.links.linkedin }] : []),
    ...(personal.links.github ? [{ text: shortUrl(personal.links.github), href: personal.links.github }] : []),
    { text: shortUrl(urlFor(profile, lang)), href: urlFor(profile, lang) },
  ];

  const labels = {
    summary: lang === 'es' ? 'Resumen profesional' : 'Professional summary',
    experience: lang === 'es' ? 'Experiencia profesional' : 'Professional experience',
    education: lang === 'es' ? 'Educación' : 'Education',
    skills: lang === 'es' ? 'Habilidades técnicas' : 'Technical skills',
    languages: lang === 'es' ? 'Idiomas' : 'Languages',
    // "Certifications" only once there is a proctored vendor certification; until then they are courses.
    certifications: pdfCerts.some((c) => c.kind === 'certification')
      ? (lang === 'es' ? 'Certificaciones y cursos' : 'Certifications and courses')
      : (lang === 'es' ? 'Cursos' : 'Courses'),
    publications: lang === 'es' ? 'Publicaciones' : 'Publications',
    projects: lang === 'es' ? 'Proyectos personales' : 'Personal projects',
  };

  return React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: 'A4', style: styles.page },
      // Header
      React.createElement(
        View,
        { style: styles.header },
        React.createElement(Text, { style: styles.name }, personal.name),
        React.createElement(Text, { style: styles.title }, t(headerTitle, lang)),
        ...[contactRow, linkRow].map((row, r) =>
          React.createElement(
            View,
            { key: `row-${r}`, style: styles.contactRow },
            ...row.flatMap((part, i) => [
              i > 0 ? React.createElement(Text, { key: `sep-${i}`, style: styles.contactSep }, '·') : null,
              part.href
                ? React.createElement(Link, { key: part.text, src: part.href, style: styles.link }, part.text)
                : React.createElement(Text, { key: part.text, style: styles.contactItem }, part.text),
            ])
          )
        )
      ),
      // Summary (short version for this profile)
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, labels.summary),
        React.createElement(
          Text,
          { style: styles.summary },
          t(summaryShortForProfile(summary.short, profile), lang)
        )
      ),
      // Experience
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, labels.experience),
        ...pdfExperience.map((job, index) =>
          React.createElement(
            View,
            { key: index, style: styles.itemContainer },
            React.createElement(
              View,
              { style: styles.itemHeader, minPresenceAhead: 48 },
              React.createElement(
                View,
                null,
                React.createElement(
                  Text,
                  { style: styles.itemTitle },
                  t(job.title[profile], lang)
                ),
                React.createElement(
                  Text,
                  { style: styles.itemSubtitle },
                  job.sector ? `${companyName(job.company, lang)} · ${t(job.sector, lang)}` : companyName(job.company, lang)
                )
              ),
              React.createElement(
                View,
                null,
                React.createElement(
                  Text,
                  { style: styles.itemDate },
                  `${formatDate(job.startDate, lang)} – ${formatDate(job.endDate, lang)}`
                )
              )
            ),
            React.createElement(
              View,
              { style: styles.bulletList },
              ...jobHighlightsForProfile(job.highlights, profile, lang).map((highlight, i) =>
                React.createElement(
                  View,
                  { key: i, style: styles.bulletItem, wrap: false },
                  React.createElement(Text, { style: styles.bullet }, '•'),
                  React.createElement(Text, { style: styles.bulletText }, highlight)
                )
              )
            )
          )
        )
      ),
      // Education
      React.createElement(
        View,
        { style: styles.section },
        ...pdfEducation.map((edu, index) =>
          React.createElement(
            View,
            { key: index, style: styles.itemContainer, wrap: false },
            // The heading travels with the first degree, so it never sits alone at the foot of a page.
            index === 0 ? React.createElement(Text, { style: styles.sectionTitle }, labels.education) : null,
            React.createElement(
              View,
              { style: styles.itemHeader },
              React.createElement(
                View,
                null,
                React.createElement(Text, { style: styles.itemTitle }, t(edu.degree, lang)),
                React.createElement(Text, { style: styles.itemSubtitle }, edu.institution)
              ),
              React.createElement(
                View,
                null,
                React.createElement(
                  Text,
                  { style: styles.itemDate },
                  `${formatDate(edu.startDate, lang)} – ${formatDate(edu.endDate, lang)}`
                )
              )
            ),
            edu.highlights && edu.highlights[lang] && React.createElement(
              View,
              { style: styles.bulletList },
              ...edu.highlights[lang].map((highlight, i) =>
                React.createElement(
                  View,
                  { key: i, style: styles.bulletItem, wrap: false },
                  React.createElement(Text, { style: styles.bullet }, '•'),
                  React.createElement(Text, { style: styles.bulletText }, highlight)
                )
              )
            )
          )
        )
      ),
      // Publications (if any for this profile)
      pdfPublications.length > 0 && React.createElement(
        View,
        { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, labels.publications),
        ...pdfPublications.map((pub, index) =>
          React.createElement(
            View,
            { key: index, style: styles.publicationItem },
            React.createElement(Text, { style: styles.publicationTitle }, pub.title),
            React.createElement(Text, { style: styles.publicationJournal }, `${pub.journal}, ${pub.year}`)
          )
        )
      ),
      // Personal projects (name, year and one line each)
      pdfProjects.length > 0 && React.createElement(
        View,
        { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, labels.projects),
        ...pdfProjects.map((project, index) =>
          React.createElement(
            View,
            { key: index, style: styles.publicationItem },
            React.createElement(Text, { style: styles.publicationTitle }, `${t(project.name, lang)} (${project.year})`),
            React.createElement(Text, { style: styles.projectText }, t(project.description, lang)),
            React.createElement(Text, { style: styles.publicationJournal }, project.tech.join(' · '))
          )
        )
      ),
      // Two columns: Skills and Languages/Certifications
      React.createElement(
        View,
        { style: styles.twoColumn },
        // Skills column
        React.createElement(
          View,
          { style: [styles.section, styles.column] },
          React.createElement(Text, { style: styles.sectionTitle }, labels.skills),
          ...pdfSkills.slice(0, MAX_SKILL_CATEGORIES).map((category, index) =>
            React.createElement(
              View,
              { key: index, style: styles.skillCategory },
              React.createElement(Text, { style: styles.skillCategoryTitle }, `${t(category.name, lang)}:`),
              React.createElement(Text, { style: styles.skillItem }, (lang === 'es' && category.itemsEs ? category.itemsEs : category.items).join(', '))
            )
          )
        ),
        // Languages and certifications column
        React.createElement(
          View,
          { style: [styles.section, styles.columnRight] },
          React.createElement(Text, { style: styles.sectionTitle }, labels.languages),
          ...languages.map((language, index) =>
            React.createElement(
              View,
              { key: index, style: styles.languageRow },
              React.createElement(Text, { style: styles.languageName }, t(language.name, lang)),
              React.createElement(
                Text,
                { style: styles.languageLevel },
                `${t(language.level, lang)}${language.score ? ` (${language.score})` : ''}`
              )
            )
          ),
          pdfCerts.length > 0 && React.createElement(
            View,
            { style: { marginTop: 12 } },
            React.createElement(Text, { style: styles.sectionTitle }, labels.certifications),
            ...pdfCerts.slice(0, MAX_PDF_CERTIFICATIONS).map((cert, index) =>
              React.createElement(
                View,
                { key: index, style: { marginBottom: 3 } },
                React.createElement(Text, { style: styles.skillCategoryTitle }, cert.name),
                React.createElement(Text, { style: styles.skillItem }, `${cert.issuer} • ${formatDate(cert.date, lang)}`)
              )
            )
          )
        )
      )
    )
  );
}

// =============================================================================
// PDF Generation
// =============================================================================

async function generatePdf(
  data: ResumeDataRaw,
  titles: TitlesData,
  profile: Profile,
  lang: Language,
  outputDir: string
) {
  const outputPath = path.join(outputDir, cvFileName(profile, lang));

  console.log(`  Generating ${PROFILE_FILE_NAMES[profile]} (${lang.toUpperCase()})...`);

  const document = createPdfDocument(data, titles, profile, lang);
  await renderToFile(document, outputPath);

  console.log(`  ✓ ${outputPath}`);
}

async function main() {
  const projectRoot = path.resolve(__dirname, '..');

  // Read YAML data
  const yamlPath = path.join(projectRoot, 'public', 'data', 'resume.yaml');
  const yamlContent = fs.readFileSync(yamlPath, 'utf-8');
  const data = yaml.load(yamlContent) as ResumeDataRaw;

  // Read titles.json
  const titlesPath = path.join(projectRoot, 'public', 'data', 'titles.json');
  const titlesContent = fs.readFileSync(titlesPath, 'utf-8');
  const titles = JSON.parse(titlesContent) as TitlesData;

  // Create output directory
  const outputDir = path.join(projectRoot, 'public', 'cv');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log('\n📄 Generating PDF CVs...\n');

  // npm run pdf:es | pdf:en | pdf:all
  const arg = process.argv[2] ?? 'all';
  const languages: Language[] = arg === 'es' || arg === 'en' ? [arg] : ['es', 'en'];

  try {
    for (const profile of PROFILES) {
      for (const lang of languages) {
        await generatePdf(data, titles, profile, lang, outputDir);
      }
    }

    console.log(`\n✅ ${PROFILES.length * languages.length} PDFs generated\n`);
    console.log('Files created:');
    const files = fs.readdirSync(outputDir).filter(f => f.endsWith('.pdf'));
    files.forEach(f => console.log(`  - ${f}`));
  } catch (error) {
    console.error('\n❌ Error generating PDFs:', error);
    process.exit(1);
  }
}

main();
