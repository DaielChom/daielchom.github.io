import { useState } from 'react';
import { useMediaQuery } from '@/lib/hooks';
import type { Labels, Language, NormalizedExperience } from '@/types/resume';
import { companyName, formatDuration, formatRange, t, yearRange } from '@/lib/format';
import { Chip, Icon, Title } from './ui';

interface ExperienceProps {
  jobs: NormalizedExperience[];
  labels: Labels;
  lang: Language;
}

/** Highlights shown on every job without a click, so the list can be scanned (one on a phone). */
const VISIBLE = 2;
const PHONE = '(max-width: 599px)';

function slug(job: NormalizedExperience): string {
  return `${job.company}-${job.startDate}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function Job({ job, labels, lang, startOpen }: { job: NormalizedExperience; labels: Labels; lang: Language; startOpen: boolean }) {
  const phone = useMediaQuery(PHONE);
  const [open, setOpen] = useState(startOpen && !phone);
  const id = slug(job);
  const items = job.highlights[lang] ?? job.highlights.es;
  const visible = phone ? 1 : VISIBLE;
  const rest = items.length - visible;

  return (
    <article id={id} className={open ? 'job is-open' : 'job'} data-reveal>
      <header className="job__head">
        <div className="job__name">
          <h3 className="job__company">{companyName(job.company, lang)}</h3>
          <p className="job__role">{t(job.title, lang)}</p>
        </div>
        <Chip>
          <span className="num">{yearRange(job.startDate, job.endDate, lang)}</span>
        </Chip>
      </header>

      <div className="job__body">
        <div>
          <p className="job__when">
            {formatRange(job.startDate, job.endDate, lang)} · {formatDuration(job.startDate, job.endDate, lang)}
          </p>
          <ul className="job__list" id={`${id}-list`}>
            {(open ? items : items.slice(0, visible)).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {open && job.keywords.length > 0 && (
            <ul className="tags">
              {job.keywords.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          )}
          {(rest > 0 || job.keywords.length > 0) && (
            <button
              type="button"
              className="job__more"
              aria-expanded={open}
              aria-controls={`${id}-list`}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="job__toggle" aria-hidden="true">
                <Icon name="plus" size={18} />
              </span>
              {open
                ? t(labels.experience.less, lang)
                : rest > 0
                  ? t(rest === 1 ? labels.experience.moreOne : labels.experience.more, lang).replace('{n}', String(rest))
                  : t(labels.experience.tools, lang)}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

/** Every job readable at a glance: name, role, dates and two achievements; the rest on demand. No places: the work, not the city. */
export function Experience({ jobs, labels, lang }: ExperienceProps) {
  return (
    <section className="experience" id="experiencia" aria-labelledby="experience-title">
      <div className="experience__head">
        <Title text={t(labels.experience.heading, lang)} id="experience-title" />
        <p data-reveal>
          {lang === 'es' ? 'Retail, banca, trading y academia.' : 'Retail, banking, trading and academia.'}
        </p>
      </div>
      <div className="jobs">
        {jobs.map((job, index) => (
          <Job key={slug(job)} job={job} labels={labels} lang={lang} startOpen={index === 0} />
        ))}
      </div>
    </section>
  );
}
