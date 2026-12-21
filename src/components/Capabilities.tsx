import type { Capability, Labels, Language, SkillCategory } from '@/types/resume';
import { t } from '@/lib/format';
import { Icon, Title } from './ui';

interface CapabilitiesProps {
  items: Capability[];
  skills: SkillCategory[];
  labels: Labels;
  lang: Language;
}

/** "What I do": the dark rounded panel with service cards, then the tools by group. */
export function Capabilities({ items, skills, labels, lang }: CapabilitiesProps) {
  const groups = [...skills].sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));
  return (
    <section className="dark-panel capabilities" id="lo-que-hago" aria-labelledby="capabilities-title">
      <div className="panel-head">
        <Title text={t(labels.capabilities.title, lang)} id="capabilities-title" />
        <p data-reveal>{t(labels.capabilities.note, lang)}</p>
      </div>

      <ul className="services">
        {items.map((item, i) => (
          <li key={item.name.en} className={i === 0 ? 'service service--lead' : 'service'} data-reveal>
            <div className="service__head">
              <h3>{t(item.name, lang)}</h3>
              <span className="service__arrow" aria-hidden="true">
                <Icon name="arrow" size={18} />
              </span>
            </div>
            <p>{item.detail}</p>
          </li>
        ))}
      </ul>

      <div className="toolbox">
        {groups.map((group) => (
          <div className="toolbox__group" key={group.name.en} data-reveal>
            <h3>{t(group.name, lang)}</h3>
            <ul>
              {group.items.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
