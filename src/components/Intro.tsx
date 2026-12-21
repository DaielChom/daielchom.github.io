import type { Labels, Language, ResumeData } from '@/types/resume';
import { t, yearsOfExperience } from '@/lib/format';
import { Icon, Title } from './ui';

interface IntroProps {
  data: ResumeData;
  labels: Labels;
  lang: Language;
}

/** "In short": the portrait framed on a pale panel, three tool bubbles around it, the case on the right. */
export function Intro({ data, labels, lang }: IntroProps) {
  const es = lang === 'es';
  const years = yearsOfExperience(data.experience);
  const facts = [
    { value: `${years}+`, label: es ? 'años llevando modelos a producción' : 'years shipping models to production' },
    { value: '2', label: es ? 'países donde corren mis modelos' : 'countries running my models' },
  ];

  return (
    <section className="intro" id="en-pocas-palabras" aria-labelledby="intro-title">
      <div className="intro__panel">
        <figure className="intro__figure" data-reveal>
          <div className="intro__shape" aria-hidden="true" />
          <img src={`/images/${data.personal.photo}`} alt={t(labels.intro.photoAlt, lang)} width={1000} height={1333} loading="lazy" />
          <span className="bubble bubble--a" aria-hidden="true">
            <Icon name="agent" />
          </span>
          <span className="bubble bubble--b" aria-hidden="true">
            <Icon name="data" />
          </span>
          <span className="bubble bubble--c" aria-hidden="true">
            <Icon name="model" />
          </span>
        </figure>

        <div className="intro__text">
          <Title text={t(labels.intro.title, lang)} id="intro-title" />
          <p className="intro__lead" data-reveal>
            {t(labels.intro.statement, lang)}
          </p>
          <p className="intro__body" data-reveal>
            {t(data.summary.short, lang)}
          </p>
          <dl className="intro__facts" data-reveal>
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd className="num">{f.value}</dd>
              </div>
            ))}
          </dl>
          <a className="button button--lead" href="#lo-que-hago" data-reveal>
            <span className="button__icon">
              <Icon name="arrow" size={18} />
            </span>
            {t(labels.intro.more, lang)}
          </a>
        </div>
      </div>
    </section>
  );
}
