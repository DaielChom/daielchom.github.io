import { useEffect, useRef, useState } from 'react';
import type { Labels, Language, Personal, Profile } from '@/types/resume';
import { t } from '@/lib/format';
import { PROFILE_LABELS, cvFileName } from '@/lib/profiles';
import { useLanguage } from '@/context/language';
import { Icon } from './ui';

interface NavbarProps {
  labels: Labels;
  lang: Language;
  profile: Profile;
  links: Personal['links'];
}

/** The same two profiles as the hero; the other channels live in the contact section. */
const SOCIAL: { key: keyof Personal['links']; name: string }[] = [
  { key: 'linkedin', name: 'LinkedIn' },
  { key: 'github', name: 'GitHub' },
];

/** Sections in page order; the bar marks the one being read. */
const SECTIONS = [
  { id: 'experiencia', key: 'experience' },
  { id: 'lo-que-hago', key: 'capabilities' },
  { id: 'proyectos', key: 'projects' },
  { id: 'sobre-mi', key: 'about' },
  { id: 'contacto', key: 'contact' },
] as const;

const SHORT: Record<(typeof SECTIONS)[number]['key'], Record<Language, string>> = {
  experience: { es: 'Experiencia', en: 'Experience' },
  capabilities: { es: 'Lo que hago', en: 'What I do' },
  projects: { es: 'Proyectos', en: 'Projects' },
  about: { es: 'Sobre mí', en: 'About' },
  contact: { es: 'Contacto', en: 'Contact' },
};

/** The listed section crossing the upper third of the screen, or '' (the hero, or a section not in the bar). */
function useActiveSection(): string {
  const [active, setActive] = useState('');
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      const hit = SECTIONS.find((s) => {
        const box = document.getElementById(s.id)?.getBoundingClientRect();
        return box !== undefined && box.top <= line && box.bottom > line;
      });
      setActive(hit?.id ?? '');
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return active;
}

/** Hides the bar while scrolling down, shows it again on the way up. */
function useHideOnScroll(locked: boolean): boolean {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last.current;
      if (Math.abs(delta) > 6) setHidden(!locked && delta > 0 && y > 160);
      last.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [locked]);
  return hidden && !locked;
}

export function Navbar({ labels, lang, profile, links }: NavbarProps) {
  const { setLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const active = useActiveSection();
  const hidden = useHideOnScroll(menuOpen || focusInside);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstMenuLink = useRef<HTMLAnchorElement>(null);
  const es = lang === 'es';
  const cv = `/cv/${cvFileName(profile, lang)}`;
  const cvLabel = `${t(labels.hero.download, lang)} · ${t(PROFILE_LABELS[profile], lang)}`;

  // Menu: lock the page behind it, close with Escape, focus the first link.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = 'hidden';
    // Everything outside the bar goes inert, so Tab stays in the menu and the bar.
    const nav = menuButton.current?.closest('nav');
    const outside = Array.from(nav?.parentElement?.children ?? []).filter((el) => el !== nav);
    outside.forEach((el) => el.setAttribute('inert', ''));
    firstMenuLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      outside.forEach((el) => el.removeAttribute('inert'));
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const languages = (
    <div className="lang" role="group" aria-label={es ? 'Idioma' : 'Language'}>
      {(['es', 'en'] as const).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          lang={code}
          aria-label={code === 'es' ? 'Español' : 'English'}
          onClick={() => setLanguage(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <nav
      className={`navbar${hidden ? ' is-hidden' : ''}`}
      aria-label={es ? 'Principal' : 'Main'}
      onFocus={() => setFocusInside(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false);
      }}
    >
      {/* The DCP logotype (the C in clay), a rule, then the name. */}
      <a className="navbar__mark" href="#inicio">
        <svg className="navbar__logo" viewBox="0 0 62 24" width="62" height="24" aria-hidden="true">
          <path d="M0 0h6a12 12 0 0 1 0 24H0z" fill="currentColor" />
          <path d="M37.4 5.6a9 9 0 1 0 0 12.8" fill="none" stroke="var(--logo-c)" strokeWidth="6" />
          <path d="M44 0h10a8 8 0 0 1 0 16h-4v8h-6zM50 5v6h4a3 3 0 0 0 0-6z" fill="currentColor" fillRule="evenodd" />
        </svg>
        <span className="navbar__name">Daniel Carvajal Patiño</span>
      </a>

      <ul className="navbar__links">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>
              {SHORT[s.key][lang]}
            </a>
          </li>
        ))}
      </ul>

      <div className="navbar__end">
        {languages}
        <a className="button button--small navbar__cv" href={cv} download aria-label={cvLabel}>
          <Icon name="down" size={18} />
          <span>{es ? 'Descargar CV' : 'Download CV'}</span>
        </a>
        <button
          ref={menuButton}
          type="button"
          className="navbar__menu-button"
          aria-expanded={menuOpen}
          aria-controls="menu-panel"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span>{menuOpen ? (es ? 'Cerrar' : 'Close') : es ? 'Menú' : 'Menu'}</span>
          {/* Two bars that turn into an X while the menu is open. */}
          <span className="navbar__burger" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      {/* Full-screen menu for tablets and phones (reference 2's "MENU"). */}
      <div id="menu-panel" className={`menu${menuOpen ? ' is-open' : ''}`} hidden={!menuOpen}>
        <ul className="menu__links">
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a
                ref={i === 0 ? firstMenuLink : undefined}
                href={`#${s.id}`}
                aria-current={active === s.id ? 'true' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {SHORT[s.key][lang]}
              </a>
            </li>
          ))}
        </ul>
        <ul className="menu__social" aria-label={es ? 'Perfiles' : 'Profiles'}>
          {SOCIAL.filter((x) => links[x.key]).map((x) => (
            <li key={x.key}>
              <a href={links[x.key]} target="_blank" rel="noopener noreferrer">
                {x.name}
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot">
          {/* The same button as the hero; the profile goes in its accessible name. */}
          <a className="button" href={cv} download aria-label={cvLabel}>
            <Icon name="down" size={18} />
            {es ? 'Descargar CV' : 'Download CV'}
          </a>
          {languages}
        </div>
      </div>
    </nav>
  );
}
