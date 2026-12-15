import { Link } from 'react-router-dom';
import { ArrowRight, Github, Star } from 'lucide-react';
import type { Project } from '@/content/projects';
import { projectLink } from '@/content/projectLinks';
import { useLanguage } from '@/providers/LanguageContext';
import { ProjectReveal } from './ProjectReveal';

export function ProjectShowcase({ project }: { project: Project }) {
  const { t, L } = useLanguage();
  const repo = projectLink(project.repoUrl, true);

  return (
    <ProjectReveal className="project-spotlight project-glass group grid overflow-hidden rounded-3xl md:grid-cols-2">
      <div className="relative aspect-video overflow-hidden md:aspect-auto">
        <img src={project.image} alt="" className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.035]" />
        <span className="absolute start-5 top-5 inline-flex items-center gap-2 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-amber-300">
          <Star size={14} aria-hidden="true" />{t('projects.featured')}
        </span>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-4 p-6 lg:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-bold text-accent">{project.year}</span>
          {project.isDemo && <span className="text-xs text-ink-soft">{t('projects.demo')}</span>}
        </div>
        <h2 className="text-2xl font-bold lg:text-3xl">{L(project.title)}</h2>
        <p className="leading-relaxed text-ink-soft">{L(project.summary)}</p>
        <ul className="project-tech">
          {project.technologies.map(tech => <li key={tech}>{tech}</li>)}
        </ul>
        <div className="mt-1 flex flex-wrap gap-3">
          <Link className="project-action bg-accent text-surface-950" to={`/projects/${project.id}`}>
            {t('projects.view')}<ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
          {repo && (
            <a className="project-action" href={repo} target="_blank" rel="noopener noreferrer">
              <Github size={18} aria-hidden="true" />{t('projects.source')}
            </a>
          )}
        </div>
      </div>
    </ProjectReveal>
  );
}
