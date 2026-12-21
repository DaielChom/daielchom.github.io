import type { Labels, Language, ResumeData } from '@/types/resume';
import { parseMonth, t, yearRange, yearsOfExperience } from '@/lib/format';
import { Chip, Title } from './ui';

interface AboutProps {
  data: ResumeData;
  labels: Labels;
  lang: Language;
}

/** The web shows the most recent ones; the PDFs pick their own per profile. */
const MAX_CERTIFICATIONS = 10;

/** Splits the long summary into short paragraphs of two sentences. */
function paragraphs(text: string): string[] {
  const sentences = text.match(/[^.]+(?:\.(?=\s|$)|$)/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) out.push(sentences.slice(i, i + 2).join(' '));
  return out;
}

/** About: the letter beside a card of facts, then education and certifications in two columns. */
export function About({ data, labels, lang }: AboutProps) {
  const a = labels.about;
  const years = yearsOfExperience(data.experience);
  // Already filtered and ordered by the standard (strongest kind first, then most recent).
  const certifications = data.certifications.slice(0, MAX_CERTIFICATIONS);
  const publication = data.publications[0];

  return (
    <section className="about" id="sobre-mi" aria-labelledby="about-title">
      <div className="about__top">
        <div className="letter">
          <Title text={t(a.title, lang)} id="about-title" />
          {paragraphs(t(data.summary.full, lang)).map((p) => (
            <p key={p} data-reveal>
              {p}
            </p>
          ))}
        </div>
        <aside className="facts" data-reveal>
          {/* A handwritten signature (reference 2). */}
          <p className="facts__signature" aria-hidden="true">
            Daniel C.
          </p>
          <p className="facts__sign">{data.personal.name}</p>
          <p className="facts__role">{t(data.title, lang)}</p>
          <dl>
            <div>
              <dt>{t(a.base, lang)}</dt>
              <dd>{t(a.remote, lang)}</dd>
            </div>
            <div>
              <dt>{t(a.years, lang)}</dt>
              <dd>{lang === 'es' ? `Más de ${years} años` : `${years}+ years`}</dd>
            </div>
            <div>
              <dt>{t(a.languages, lang)}</dt>
              <dd>{data.languages.map((l) => `${t(l.name, lang)} (${t(l.level, lang)})`).join(', ')}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <Title text={t(a.records, lang)} className="title title--center" />
      <div className="records">
        <div className="record" data-reveal>
          <h3 className="accent">{t(a.education, lang)}</h3>
          <ul>
            {data.education.map((edu) => (
              <li key={`${edu.institution}-${edu.startDate}`}>
                <span>
                  <span className="record__name">{t(edu.degree, lang)}</span>
                  <span className="record__note">{edu.institution}</span>
                </span>
                <Chip>
                  <span className="num">{yearRange(edu.startDate, edu.endDate, lang)}</span>
                </Chip>
              </li>
            ))}
            {publication && (
              <li>
                <span>
                  <a className="record__name link" href={publication.doi} target="_blank" rel="noopener noreferrer">
                    {publication.title}
                  </a>
                  <span className="record__note">
                    {t(a.publication, lang)}, {publication.journal}
                  </span>
                </span>
                <Chip>
                  <span className="num">{publication.year}</span>
                </Chip>
              </li>
            )}
          </ul>
        </div>

        <div className="record" data-reveal>
          <h3 className="accent">{t(a.certifications, lang)}</h3>
          <ul>
            {certifications.map((cert) => (
              <li key={cert.name}>
                <span>
                  {cert.certificate ? (
                    <a
                      className="record__name link"
                      href={cert.certificate}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${cert.name}. ${t(a.viewCertificate, lang)}`}
                    >
                      {cert.name}
                    </a>
                  ) : (
                    <span className="record__name">{cert.name}</span>
                  )}
                  <span className="record__note">{cert.issuer}</span>
                </span>
                <Chip>
                  <span className="num">{parseMonth(cert.date).year}</span>
                </Chip>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
