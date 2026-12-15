import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '@/content/projects';
import { useLanguage } from '@/providers/LanguageContext';
import { ProjectReveal } from './ProjectReveal';

export function ProjectGrid({ items }: { items: Project[] }) {
  const { t, L } = useLanguage();
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((project, i) => (
        <ProjectReveal key={project.id} delay={(i % 3) * 0.12} className="min-w-0">
          <Link to={`/projects/${project.id}`} className="project-tile project-glass group flex h-full flex-col overflow-hidden rounded-3xl">
            <div className="relative aspect-[5/2] overflow-hidden">
              <img src={project.image} alt="" loading="lazy"
                className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-transparent" />
              {project.isDemo && <span className="absolute start-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs text-amber-200">{t('projects.demo')}</span>}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5 pt-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-sm font-bold text-accent">{project.year}</span>
                  <h2 className="mt-1 text-xl font-bold">{L(project.title)}</h2>
                </div>
                <span className="rounded-full border border-accent/30 p-2 text-accent transition-colors group-hover:bg-accent/10">
                  <ArrowRight size={18} aria-hidden="true" className="rtl:rotate-180" />
                </span>
              </div>
              <p className="mb-2 flex-1 text-sm leading-relaxed text-ink-soft">{L(project.summary)}</p>
              <ul className="project-tech">
                {project.technologies.map(tech => <li key={tech}>{tech}</li>)}
              </ul>
            </div>
          </Link>
        </ProjectReveal>
      ))}
    </div>
  );
}
