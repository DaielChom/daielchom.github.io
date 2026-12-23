import { useEffect, useMemo } from 'react';
import yaml from 'js-yaml';
import { LanguageProvider } from '@/context/LanguageContext';
import { useLanguage } from '@/context/language';
import type { Labels, Language, Profile, ResumeDataRaw, TitlesData } from '@/types/resume';
import { normalizeResumeData } from '@/types/resume';
import { useReveal } from '@/lib/hooks';
import { t } from '@/lib/format';
import { legacyRedirect, pageTitle, pathFor, routeFromPath, type Route } from '@/lib/routes';

// The YAML files in public/data are the single source for the site and the PDFs.
// Importing them here bundles them at build time: no loading screen, no fetch errors.
import resumeText from '../public/data/resume.yaml?raw';
import labelsText from '../public/data/labels.yaml?raw';
import titlesJson from '../public/data/titles.json';

import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { Intro } from '@/components/Intro';
import { Experience } from '@/components/Experience';
import { Capabilities } from '@/components/Capabilities';
import { Projects } from '@/components/Projects';
import { Shift } from '@/components/Shift';
import { About } from '@/components/About';
import { Contact } from '@/components/Contact';
import { Footer } from '@/components/Footer';

const rawResume = yaml.load(resumeText) as ResumeDataRaw;
const labels = yaml.load(labelsText) as Labels;
const titles = titlesJson as unknown as TitlesData;

function AppContent({ profile }: { profile: Profile }) {
  const { language: lang } = useLanguage();
  const data = useMemo(() => normalizeResumeData(rawResume, titles, profile), [profile]);

  useEffect(() => {
    document.title = pageTitle(profile, lang);
  }, [profile, lang]);

  useReveal([profile, lang]);

  return (
    <>
      <a className="skip" href="#experiencia">
        {t(labels.nav.skip, lang)}
      </a>
      <Navbar labels={labels} lang={lang} profile={profile} links={data.personal.links} />
      <main>
        <Hero data={data} labels={labels} lang={lang} />
        <Experience jobs={data.experience} labels={labels} lang={lang} />
        <Intro data={data} labels={labels} lang={lang} profile={profile} />
        <Capabilities items={data.capabilities} skills={data.skills.categories} labels={labels} lang={lang} />
        <Shift labels={labels} lang={lang} profile={profile} />
        <Projects projects={data.projects} labels={labels} lang={lang} />
        <About data={data} labels={labels} lang={lang} />
        <Contact personal={data.personal} labels={labels} lang={lang} profile={profile} />
      </main>
      <Footer data={data} labels={labels} lang={lang} />
    </>
  );
}

/** The page this URL stands for. Old ?perfil=&lang= links are moved to their new path first. */
function currentRoute(): Route {
  const route = routeFromPath(window.location.pathname);
  const legacy = legacyRedirect(window.location.search, route);
  if (legacy) {
    window.history.replaceState(null, '', legacy + window.location.hash);
    return routeFromPath(legacy);
  }
  return route;
}

const route = currentRoute();

/** Same page, other language: keeps the section the reader was on. */
function goToLanguage(lang: Language) {
  window.location.assign(pathFor(route.profile, lang) + window.location.hash);
}

export default function App() {
  return (
    <LanguageProvider language={route.lang} onChange={goToLanguage}>
      <AppContent profile={route.profile} />
    </LanguageProvider>
  );
}
