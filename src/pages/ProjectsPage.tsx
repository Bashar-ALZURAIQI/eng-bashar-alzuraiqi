import { useMemo, useState } from 'react';
import { ProjectShowcase } from '@/components/ProjectShowcase';
import { Cpu, Monitor, BrainCircuit, Microscope, Search, SearchX } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageContext';
import { projects, projectCategories } from '@/content/projects';
import { ProjectCard } from '@/components/ProjectCard';
import { ProjectReveal } from '@/components/ProjectReveal';
import './Projects.css';
import { StaggerGroup } from '@/components/Reveal';

const icons = { engineering: Cpu, software: Monitor, ai: BrainCircuit, research: Microscope };

export function ProjectsPage() {
  const { t, L } = useLanguage();
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      const haystack = [p.title.en, p.title.ar, p.title.tr, ...p.technologies]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  const featured = filtered.find((p) => p.featured);
  const heading = t('projects.heading').split(' ');
  const accent = heading.length > 1 ? heading.pop() : null;
  const rest = filtered.filter((p) => p.id !== featured?.id);

  return (
    <main className="projects-page pb-24">
      <header className="relative pb-8 pt-32 sm:pt-36">
        <svg aria-hidden="true" viewBox="0 0 280 156" fill="none" stroke="currentColor"
          className="project-traces pointer-events-none absolute end-0 top-20 w-[42%] max-w-xl text-accent/50 rtl:-scale-x-100">
          {['M280 25H182L150 57H69L28 90', 'M280 48H215L183 80H110L75 115'].map(d => (
            <g key={d}>
              <path d={d} />
              <path className="project-pulse" d={d} pathLength="100" strokeDasharray=".1 99.9"
                strokeLinecap="round" strokeWidth="5" />
            </g>
          ))}
        </svg>
        <ProjectReveal className="public-container relative">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[.24em] text-accent rtl:tracking-normal">{t('nav.projects')}</p>
          <h1 className="text-[clamp(2.75rem,6vw,5rem)] font-bold leading-tight tracking-tight rtl:tracking-normal">
            {heading.join(' ')}<span className="text-accent">{accent && ' ' + accent}.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-ink-soft sm:text-lg">{t('projects.subtitle')}</p>
        </ProjectReveal>
      </header>
      <div className="public-container">
          <div className="relative mb-7 flex flex-wrap items-center justify-between gap-4 border-t border-accent/10 pt-7">
            <div role="group" aria-label={t('nav.projects')} className="flex flex-wrap gap-2">
              {projectCategories.map((c) => {
                const Icon = c.id === 'all' ? null : icons[c.id];
                const active = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(c.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'border-accent bg-accent text-surface-950 shadow-[0_0_18px_rgb(var(--c-accent)/.22)]'
                        : 'border-accent/20 text-ink-soft hover:border-accent/60 hover:text-accent'
                    }`}
                  >
                    {Icon && <Icon size={16} aria-hidden="true" />}
                    {c.id === 'ai' ? t('projects.ai') : L(c.label)}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('projects.search')}
                aria-label={t('projects.search')}
                className="w-full rounded-full border border-line bg-surface-900 py-2.5 pe-4 ps-10 text-sm text-ink placeholder:text-ink-dim focus:border-accent/60 focus:outline-none"
              />
            </div>
          </div>

          {featured && <ProjectShowcase project={featured} />}
          {rest.length > 0 && (
            <StaggerGroup className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p, i) => (
                <ProjectCard key={p.id} project={p} index={i} />
              ))}
            </StaggerGroup>
          )}
          {!filtered.length && (
            <div className="mt-16 flex flex-col items-center gap-4 py-20 text-center">
              <SearchX className="h-10 w-10 text-ink-dim" aria-hidden="true" />
              <p className="text-ink-soft">{t('projects.empty')}</p>
            </div>
          )}
        </div>
    </main>
  );
}
