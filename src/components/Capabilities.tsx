import { useState } from 'react';
import type { Capability, Labels, Language, SkillCategory } from '@/types/resume';
import { useMediaQuery } from '@/lib/hooks';
import { t } from '@/lib/format';
import { Icon, Title } from './ui';

interface CapabilitiesProps {
  items: Capability[];
  skills: SkillCategory[];
  labels: Labels;
  lang: Language;
}

/** Tool groups shown on a phone before "show all": the full list is several screens long. */
const PHONE_GROUPS = 3;

/** "What I do": the dark rounded panel with service cards, then the tools by group. */
export function Capabilities({ items, skills, labels, lang }: CapabilitiesProps) {
  const groups = [...skills].sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));
  const phone = useMediaQuery('(max-width: 599px)');
  const [allTools, setAllTools] = useState(false);
  const folded = phone && !allTools && groups.length > PHONE_GROUPS;
  const shown = folded ? groups.slice(0, PHONE_GROUPS) : groups;
  const es = lang === 'es';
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
            <p>{t(item.detail, lang)}</p>
          </li>
        ))}
      </ul>

      <div className="toolbox" id="toolbox">
        {shown.map((group) => (
          <div className="toolbox__group" key={group.name.en} data-reveal>
            <h3>{t(group.name, lang)}</h3>
            <ul>
              {(lang === 'es' && group.itemsEs ? group.itemsEs : group.items).map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {folded && (
        <button type="button" className="toolbox__more" aria-controls="toolbox" aria-expanded={false} onClick={() => setAllTools(true)}>
          <span className="job__toggle" aria-hidden="true">
            <Icon name="plus" size={18} />
          </span>
          {es
            ? `Ver ${groups.length - PHONE_GROUPS} grupos más`
            : `Show ${groups.length - PHONE_GROUPS} more groups`}
        </button>
      )}
    </section>
  );
}
