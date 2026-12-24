import type { Labels, Language, ResumeData } from '@/types/resume';
import { t } from '@/lib/format';
import { PROFILES, PROFILE_LABELS, cvFileName } from '@/lib/profiles';
import { pathFor } from '@/lib/routes';

interface FooterProps {
  data: ResumeData;
  labels: Labels;
  lang: Language;
}

const SOCIAL: { key: keyof ResumeData['personal']['links']; name: string }[] = [
  { key: 'linkedin', name: 'LinkedIn' },
  { key: 'github', name: 'GitHub' },
  { key: 'twitter', name: 'X / Twitter' },
  { key: 'telegram', name: 'Telegram' },
  { key: 'instagram', name: 'Instagram' },
];

function formatDay(value: string, lang: Language): string {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d || 1).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** The dark close, as the reference's header: menu, links and CVs, then the name at full width. */
export function Footer({ data, labels, lang }: FooterProps) {
  const f = labels.footer;
  const nav = [
    { href: '#lo-que-hago', label: labels.nav.capabilities },
    { href: '#experiencia', label: labels.nav.experience },
    { href: '#proyectos', label: labels.projects.title },
    { href: '#sobre-mi', label: labels.nav.about },
    { href: '#inicio', label: f.top },
  ];

  return (
    <footer className="footer">
      <div className="footer__cols">
        <nav aria-label={t(f.navigation, lang)}>
          <h2>{t(f.navigation, lang)}</h2>
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{t(item.label, lang)}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>{t(f.social, lang)}</h2>
          <ul>
            {SOCIAL.filter((s) => data.personal.links[s.key]).map((s) => (
              <li key={s.key}>
                <a href={data.personal.links[s.key]} target="_blank" rel="noopener noreferrer">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{t(f.cv, lang)}</h2>
          <ul>
            {[data.profile].map((profile) => (
              <li key={profile} className="footer__cv">
                <span>{t(PROFILE_LABELS[profile], lang)}</span>
                <a href={`/cv/${cvFileName(profile, 'es')}`} download aria-label={`${t(PROFILE_LABELS[profile], lang)}, español`}>
                  ES
                </a>
                <a href={`/cv/${cvFileName(profile, 'en')}`} download aria-label={`${t(PROFILE_LABELS[profile], lang)}, English`}>
                  EN
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="footer__mark" aria-hidden="true">
        Daniel Carvajal Patiño<span className="accent">.</span>
      </p>

      <div className="footer__legal">
        <p>
          © {new Date().getFullYear()} Daniel Carvajal Patiño. {t(f.updated, lang)} {formatDay(data.meta.lastUpdated, lang)}.
        </p>
        {/* The only way to the other profile: quiet on purpose, so each page reads as one role. */}
        {PROFILES.filter((p) => p !== data.profile).map((p) => (
          <a key={p} href={pathFor(p, lang)}>
            {t(labels.hero.viewAs, lang)} {t(PROFILE_LABELS[p], lang)}
          </a>
        ))}
      </div>
    </footer>
  );
}
