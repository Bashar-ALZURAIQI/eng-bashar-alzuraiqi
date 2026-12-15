import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Github, Star } from 'lucide-react';
import { projectCategories, type Project } from '@/content/projects';
import { projectLink } from '@/content/projectLinks';
import { useLanguage } from '@/providers/LanguageContext';
import { ProjectReveal } from './ProjectReveal';

import { ProjectImage } from './ProjectImage';

export function ProjectShowcase({ project, detail = false }: { project: Project; detail?: boolean }) {
  const { t, L } = useLanguage();
  const Title = detail ? 'h1' : 'h2';
  const category = projectCategories.find(c => c.id === project.category);
  const demo = projectLink(project.demoUrl);
  const repo = projectLink(project.repoUrl, true);

  const featured = project.featured && (
    <span className="inline-flex items-center gap-2 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-amber-300">
      <Star size={14} aria-hidden="true" />{t('projects.featured')}
    </span>
  );

  return (
    <ProjectReveal className={detail
      ? 'project-spotlight grid gap-6 lg:min-h-[18rem] md:grid-cols-2 lg:gap-10'
      : 'project-spotlight project-glass group grid overflow-hidden rounded-3xl md:grid-cols-2'}>
      <div className="relative aspect-video overflow-hidden md:aspect-auto">
        {detail ? <ProjectImage src={project.image} alt={L(project.title)} /> : (
          <>
            <img src={project.image} alt="" className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.035]" />
            <div className="absolute start-5 top-5">{featured}</div>
          </>
        )}
      </div>
      <div className={`flex min-w-0 flex-col justify-center gap-4 ${detail ? 'md:py-3' : 'p-6 lg:p-10'}`}>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-bold text-accent">{project.year}</span>
          {detail && category && <span className="text-sm text-ink-soft">{category.id === 'ai' ? t('projects.ai') : L(category.label)}</span>}
          {detail && featured}
          {project.isDemo && <span className="text-xs text-ink-soft">{t('projects.demo')}</span>}
        </div>
        <Title className="text-2xl font-bold lg:text-3xl">{L(project.title)}</Title>
        <p className="leading-relaxed text-ink-soft">{L(project.summary)}</p>
        <ul className="project-tech">
          {project.technologies.map(tech => <li key={tech}>{tech}</li>)}
        </ul>
        {(!detail || demo || repo) && <div className="mt-1 flex flex-wrap gap-3">
          {!detail && <Link className="project-action bg-accent text-surface-950" to={`/projects/${project.id}`}>
            {t('projects.view')}<ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
          </Link>}
          {detail && demo && (
            <a className="project-action bg-accent text-surface-950" href={demo} target="_blank" rel="noopener noreferrer">
              {t('projects.live')}<ExternalLink size={16} aria-hidden="true" />
            </a>
          )}
          {repo && (
            <a className="project-action" href={repo} target="_blank" rel="noopener noreferrer">
              <Github size={18} aria-hidden="true" />{t('projects.source')}
            </a>
          )}
        </div>}
      </div>
    </ProjectReveal>
  );
}
