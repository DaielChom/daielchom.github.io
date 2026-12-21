import type { Labels, Language, Project } from '@/types/resume';
import { t } from '@/lib/format';
import { Chip, Icon, Title } from './ui';

interface ProjectsProps {
  projects: Project[];
  labels: Labels;
  lang: Language;
}

/** Personal projects on the second dark panel, like the reference's portfolio block. */
export function Projects({ projects, labels, lang }: ProjectsProps) {
  if (!projects.length) return null;
  return (
    <section className="dark-panel projects" id="proyectos" aria-labelledby="projects-title">
      <div className="panel-head">
        <Title text={t(labels.projects.title, lang)} id="projects-title" />
        <p data-reveal>{t(labels.projects.note, lang)}</p>
      </div>
      <div className="projects__list">
        {projects.map((project) => (
          <article className="project" key={project.name.en} data-reveal>
            <Chip tone="accent">
              <span className="num">{project.year}</span>
            </Chip>
            <h3>{t(project.name, lang)}</h3>
            <p className="project__text">{t(project.description, lang)}</p>
            {project.highlights && (
              <ul className="project__list">
                {project.highlights[lang].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <ul className="tags tags--dark">
              {project.tech.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
            {project.link && (
              <a className="project__link" href={project.link} target="_blank" rel="noreferrer">
                <span className="service__arrow" aria-hidden="true">
                  <Icon name="arrow" size={18} />
                </span>
                {t(labels.projects.code, lang)}
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
