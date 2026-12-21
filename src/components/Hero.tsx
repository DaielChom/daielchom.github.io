import type { Labels, Language, Profile, ResumeData } from '@/types/resume';
import { t, yearsOfExperience } from '@/lib/format';
import { PROFILE_LABELS, cvFileName } from '@/lib/profiles';
import { Icon, type IconName } from './ui';

interface HeroProps {
  data: ResumeData;
  labels: Labels;
  lang: Language;
}

/** A short role for the headline, in two lines at most; the seniority goes in the status line above it. */
const HERO_ROLES: Record<Profile, Record<Language, string>> = {
  ml: { es: 'Machine Learning Engineer', en: 'Machine Learning Engineer' },
  de: { es: 'Data Engineer', en: 'Data Engineer' },
  ds: { es: 'Data Scientist', en: 'Data Scientist' },
};

/** The two networks' own marks, filled, as the proposal shows them. */
const MARKS = {
  linkedin: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="4.6" r="2.4" />
      <path d="M3 8.6h4V21H3zM9.6 8.6h3.8v1.8c.6-1.1 2-2.1 4.1-2.1 4 0 4.7 2.6 4.7 6V21h-4v-5.8c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V21h-4.3z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 16 16" width="26" height="26" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
    </svg>
  ),
};

const SOCIAL: { key: keyof typeof MARKS; name: string }[] = [
  { key: 'linkedin', name: 'LinkedIn' },
  { key: 'github', name: 'GitHub' },
];

/** The role with its last word in the accent colour. */
function RoleTitle({ text }: { text: string }) {
  const words = text.split(' ');
  const last = words.pop();
  return (
    <>
      {words.join(' ')} <span className="accent">{last}.</span>
    </>
  );
}

/**
 * The home, after the brand guide: one line of status, the role, one sentence, one action
 * and a text link; the portrait standing on the same ground; the proof in a strip at the foot.
 */
export function Hero({ data, labels, lang }: HeroProps) {
  const profile = data.profile;
  const es = lang === 'es';
  const years = yearsOfExperience(data.experience);
  const publications = data.publications.length;
  // Companies by name: recruiters recognise names faster than a count. Academia stays in Experience.
  const companies = [
    ...new Set(
      data.experience
        .filter((j) => j.showInPdf !== false && !j.company.startsWith('Universidad'))
        .map((j) => {
          const client = j.company.match(/^(.+?) \(Cliente: (.+)\)$/);
          return client ? `${client[2]} (${es ? 'vía' : 'via'} ${client[1]})` : j.company;
        })
    ),
  ];

  // The proof: an icon, a short bold line and a muted line under it.
  // A profile that lists no publication drops that line rather than showing "0 papers".
  const proof: { icon: IconName; value: string; label: string }[] = [
    { icon: 'briefcase', value: es ? `${years}+ años` : `${years}+ years`, label: es ? 'en datos e IA' : 'in data and AI' },
    ...(publications > 0
      ? [
          {
            icon: 'paper' as IconName,
            value: es ? `${publications} ${publications === 1 ? 'artículo' : 'artículos'}` : `${publications} ${publications === 1 ? 'paper' : 'papers'}`,
            label: es ? (publications === 1 ? 'publicado' : 'publicados') : 'published',
          },
        ]
      : []),
    { icon: 'building', value: es ? 'He trabajado en' : 'I have worked at', label: companies.join(' · ') },
  ];

  return (
    <header className="hero" id="inicio">
      <div className="hero__grid">
        <div className="hero__text">
          <p className="hero__status">
            <span className="hero__dot" aria-hidden="true" />
            {data.personal.name} · Senior ·{' '}
            {es ? 'disponible en remoto' : 'open to remote work'}
          </p>
          <h1 className="hero__title">
            <RoleTitle text={HERO_ROLES[profile][lang]} />
          </h1>
          <p className="hero__tagline">
            {t(data.tagline, lang)}
          </p>
          <div className="hero__actions">
            <a className="button" href={`/cv/${cvFileName(profile, lang)}`} download>
              <Icon name="down" size={18} />
              {t(labels.hero.download, lang)} · {t(PROFILE_LABELS[profile], lang)}
            </a>
            <a className="text-link" href="#contacto">
              {t(labels.contact.write, lang)}
              <Icon name="arrow" size={18} />
            </a>
          </div>
        </div>

        {/* Two flat arcs, slate and clay, frame the portrait (drawn in CSS). */}
        <figure className="hero__figure">
          <span className="hero__disc" aria-hidden="true" />
          <img
            className="hero__portrait"
            src="/images/daniel-hero.webp"
            alt={data.personal.name}
            width={760}
            height={999}
            // React 18 only passes the lowercase attribute through to the DOM.
            {...{ fetchpriority: 'high' }}
          />
        </figure>
      </div>

      {/* The proof, in one strip at the foot (the reels' trust bar). */}
      <div className="proof">
        <ul className="proof__items">
          {proof.map((p) => (
            <li key={p.icon}>
              <Icon name={p.icon} size={32} />
              <p>
                <strong>{p.value}</strong>
                <span>{p.label}</span>
              </p>
            </li>
          ))}
        </ul>
        <ul className="proof__links" aria-label={es ? 'Perfiles' : 'Profiles'}>
          {SOCIAL.filter((x) => data.personal.links[x.key]).map((x) => (
            <li key={x.key}>
              <a href={data.personal.links[x.key]} target="_blank" rel="noopener noreferrer" aria-label={x.name}>
                {MARKS[x.key]}
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${data.personal.email}`} aria-label={es ? 'Correo' : 'Email'}>
              <Icon name="mail" size={32} />
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
