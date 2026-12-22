import type { Labels, Language, Profile } from '@/types/resume';
import { t } from '@/lib/format';
import { Icon, Title } from './ui';

interface ShiftProps {
  labels: Labels;
  lang: Language;
  profile: Profile;
}

/**
 * "From model to product": two eras joined by an arrow, each a panel with the tools of its time.
 * The Data Engineer page tells the same two eras from the platform side.
 */
export function Shift({ labels, lang, profile }: ShiftProps) {
  const s = labels.shift;
  const es = lang === 'es';
  const de = profile === 'de';
  const steps = [
    {
      key: 'before',
      era: t(s.beforeTab, lang),
      title: de ? (es ? 'Datos que alimentan modelos' : 'Data that feeds models') : es ? 'Modelos de trading y datos de banca' : 'Trading models and banking data',
      body: t(de ? s.beforeBodyDe : s.beforeBody, lang),
      tools: de ? ['Python', 'SQL', 'AWS', 'Cloudera', 'BigQuery'] : ['TensorFlow', 'PyTorch', 'GANs', 'BigQuery', 'AWS'],
      icon: 'model' as const,
    },
    {
      key: 'after',
      era: t(s.afterTab, lang),
      title: de ? (es ? 'La plataforma del equipo' : 'The team\'s data platform') : es ? 'Datos y ML en producción' : 'Data and ML in production',
      body: t(de ? s.afterBodyDe : s.afterBody, lang),
      tools: de ? ['Databricks', 'Delta Lake', 'Terraform', 'Redis', 'GitHub Actions'] : ['Databricks', 'MLflow', 'PySpark', 'Terraform', 'Claude Code'],
      icon: 'agent' as const,
    },
  ];

  return (
    <section className="process" aria-labelledby="shift-title">
      <Title text={t(de ? s.titleDe : s.title, lang)} id="shift-title" className="title title--center" />
      <ol className="process__steps">
        {steps.map((step) => (
          <li key={step.key} className={`step step--${step.key}`} data-reveal>
            <div className="step__panel">
              <p className="step__era num">{step.era}</p>
              <ul className="step__tools">
                {step.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
              <span className="step__icon" aria-hidden="true">
                <Icon name={step.icon} size={26} />
              </span>
            </div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <svg className="process__arrow" viewBox="0 0 90 24" aria-hidden="true">
        <path d="M2 14c26-8 52-8 84-2m0 0-9-8m9 8-10 7" />
      </svg>
    </section>
  );
}
