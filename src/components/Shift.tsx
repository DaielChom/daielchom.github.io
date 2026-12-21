import type { Labels, Language } from '@/types/resume';
import { t } from '@/lib/format';
import { Icon, Title } from './ui';

interface ShiftProps {
  labels: Labels;
  lang: Language;
}

/** "From model to product": two eras joined by an arrow, each a panel with the tools of its time. */
export function Shift({ labels, lang }: ShiftProps) {
  const s = labels.shift;
  const es = lang === 'es';
  const steps = [
    {
      key: 'before',
      era: t(s.beforeTab, lang),
      title: es ? 'Modelos que predicen' : 'Models that predict',
      body: t(s.beforeBody, lang),
      tools: ['TensorFlow', 'PyTorch', 'GANs', 'BigQuery', 'AWS'],
      icon: 'model' as const,
    },
    {
      key: 'after',
      era: t(s.afterTab, lang),
      title: es ? 'Modelos en producción' : 'Models in production',
      body: t(s.afterBody, lang),
      tools: ['Databricks', 'MLflow', 'PySpark', 'Terraform', 'Claude Code'],
      icon: 'agent' as const,
    },
  ];

  return (
    <section className="process" aria-labelledby="shift-title">
      <Title text={t(s.title, lang)} id="shift-title" className="title title--center" />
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
