import type { Labels, Language, Personal, Profile } from '@/types/resume';
import { t } from '@/lib/format';
import { Icon, type IconName } from './ui';

const SOCIAL: { key: keyof Personal['links']; name: string; icon: IconName }[] = [
  { key: 'linkedin', name: 'LinkedIn', icon: 'linkedin' },
  { key: 'github', name: 'GitHub', icon: 'github' },
  { key: 'telegram', name: 'Telegram', icon: 'send' },
];

interface ContactProps {
  personal: Personal;
  labels: Labels;
  lang: Language;
  profile: Profile;
}

/** The closing call: an orange rounded panel, the question large, the ways to reach me as buttons. */
export function Contact({ personal, labels, lang, profile }: ContactProps) {
  return (
    <section className="contact" id="contacto" aria-labelledby="contact-title">
      <div className="contact__panel">
        <div className="contact__text">
          <h2 id="contact-title" className="contact__title" data-reveal>
            {t(labels.contact.question, lang)}
          </h2>
          <p className="contact__sentence" data-reveal>
            {t(profile === 'de' ? labels.contact.sentenceDe : labels.contact.sentence, lang)}
          </p>
          <a className="contact__mail" href={`mailto:${personal.email}`} data-reveal>
            {personal.email}
          </a>
          <div className="contact__actions" data-reveal>
            <a className="button button--dark" href={`mailto:${personal.email}`}>
              <span className="button__icon button__icon--light">
                <Icon name="mail" size={18} />
              </span>
              {t(labels.contact.write, lang)}
            </a>
          </div>
          {/* Connect with me: square icon buttons (reference 3). */}
          <ul className="socials" aria-label={lang === 'es' ? 'Otras formas de contacto' : 'Other ways to reach me'}>
            {SOCIAL.filter((x) => personal.links[x.key]).map((x) => (
              <li key={x.key}>
                <a href={personal.links[x.key]} target="_blank" rel="noopener noreferrer" aria-label={x.name}>
                  <Icon name={x.icon} size={22} />
                </a>
              </li>
            ))}
            <li>
              <a href={`tel:${personal.phone.replace(/\s/g, '')}`} aria-label={personal.phone}>
                <Icon name="phone" size={22} />
              </a>
            </li>
          </ul>
        </div>
        <figure className="contact__figure" data-reveal>
          {/* Vertical bars behind the portrait (reference 2). */}
          <span className="bars" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <img src="/images/daniel-cutout.webp" alt="" width={760} height={999} loading="lazy" />
        </figure>
      </div>
    </section>
  );
}
