import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Monitor, BrainCircuit, Microscope, Search, SearchX, ArrowRight, FlaskConical, Star } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageContext';
import { projects, projectCategories, type Project } from '@/content/projects';
import { ProjectCard } from '@/components/ProjectCard';
import { ProjectReveal } from '@/components/ProjectReveal';
import './Projects.css';
import { Reveal, StaggerGroup } from '@/components/Reveal';

const icons = { engineering: Cpu, software: Monitor, ai: BrainCircuit, research: Microscope };

function FeaturedShowcase({ project }: { project: Project }) {
  const { t, L } = useLanguage();
  return (
    <Reveal>
      <Link
        to={`/projects/${project.id}`}
        className="card-glow group relative block overflow-hidden rounded-3xl border border-line bg-surface-900"
        aria-label={L(project.title)}
      >
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[20rem]">
            <img
              src={project.image}
              alt=""
              loading="eager"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-900/70 to-transparent md:bg-gradient-to-r md:from-transparent md:to-surface-900/60 rtl:md:bg-gradient-to-l" />
            {project.isDemo && (
              <span className="absolute start-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-surface-950/80 px-3 py-1 text-[11px] font-medium text-amber-300 backdrop-blur">
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                {t('projects.demo')}
              </span>
            )}
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent">
              <Star className="h-3 w-3" aria-hidden="true" />
              Featured
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold leading-tight sm:text-3xl">
              {L(project.title)}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">{L(project.summary)}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.technologies.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-surface-800 px-2.5 py-1 text-[11px] font-medium text-ink-soft"
                >
                  {tech}
                </span>
              ))}
            </div>
            <span className="group mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-accent">
              {t('projects.title')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </span>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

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

          {featured && <FeaturedShowcase project={featured} />}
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
