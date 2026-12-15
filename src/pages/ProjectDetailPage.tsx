import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Target,
  Lightbulb,
  UserCheck,
  Images, BookOpen, Cpu, Layers, FileText, ExternalLink,
} from 'lucide-react';
import { useLanguage } from '@/providers/LanguageContext';
import { getProject, projects, type Project } from '@/content/projects';
import { ProjectGrid } from '@/components/ProjectGrid';
import { ProjectImage } from '@/components/ProjectImage';
import { ProjectReveal as Reveal } from '@/components/ProjectReveal';
import { projectLink } from '@/content/projectLinks';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/sections/Hero';

import { ProjectShowcase } from '@/components/ProjectShowcase';
import './Projects.css';

const accentMap = {
  accent: { bg: 'bg-accent/10', text: 'text-accent' },
  secondary: { bg: 'bg-secondary/10', text: 'text-secondary' },
  violet2: { bg: 'bg-violet2/10', text: 'text-violet2' },
} as const;

function CaseSection({
  icon: Icon,
  title,
  body,
  accent = 'accent',
}: {
  icon: typeof Target;
  title: string;
  body: string;
  accent?: keyof typeof accentMap;
}) {
  const a = accentMap[accent];
  return (
    <Reveal>
      <section className="flex gap-5">
        <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${a.bg} ${a.text}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <p className="mt-2 text-sm leading-[1.8] text-ink-soft sm:text-base">{body}</p>
        </div>
      </section>
    </Reveal>
  );
}

function CaseStudy({ project }: { project: Project }) {
  const { t, L } = useLanguage();
  const images = [...new Set([...(project.screenshots ?? []), project.imageAlt].filter((src): src is string => !!src?.trim()))];
  const docs = project.publicDocs?.filter(doc => projectLink(doc.url) && L(doc.title).trim()) ?? [];
  const features = project.features?.filter(feature => L(feature).trim()) ?? [];
  const sections = [
    { id: 'overview', icon: BookOpen, label: t('projects.overview'), show: true },
    { id: 'technologies', icon: Cpu, label: t('projects.tech'), show: project.technologies.length },
    { id: 'features', icon: Layers, label: t('projects.features'), show: features.length },
    { id: 'gallery', icon: Images, label: t('projects.images'), show: images.length },
    { id: 'docs', icon: FileText, label: t('projects.docs'), show: docs.length },
  ].filter(section => section.show);
  const [active, setActive] = useState('overview');
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('.project-section');
    const update = () => {
      let current = 'overview';
      elements.forEach(element => {
        if (element.getBoundingClientRect().top <= 145) current = element.id;
      });
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <>
      <nav aria-label={L(project.title)} className="mt-8 flex flex-wrap gap-2 border-b border-accent/15 pb-4">
        {sections.map(({ id, icon: Icon, label }) => (
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
            className="project-tab inline-flex items-center gap-2 rounded-full border border-transparent px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-accent">
            <Icon size={16} aria-hidden="true" />{label}
          </a>
        ))}
      </nav>
      <section id="overview" tabIndex={-1} className={project.outcomes.length
        ? 'project-section grid items-start gap-8 lg:grid-cols-[1.55fr_1fr] lg:gap-16'
        : 'project-section'}>
        <div className="min-w-0 space-y-7">
          <Reveal>
            <h2 className="text-2xl font-bold">{t('projects.overview')}</h2>
            <p className="mt-3 max-w-[78ch] leading-7 text-ink-soft">{L(project.description)}</p>
          </Reveal>
          {project.problem && <CaseSection icon={Target} title={t('projects.problem')} body={L(project.problem)} />}
          {project.solution && <CaseSection icon={Lightbulb} title={t('projects.solution')} body={L(project.solution)} accent="secondary" />}
          {project.contributions && <CaseSection icon={UserCheck} title={t('projects.contributions')} body={L(project.contributions)} accent="violet2" />}
        </div>
        {!!project.outcomes.length && (
          <Reveal delay={0.12} className="project-glass rounded-2xl p-6">
            <h2 className="text-xl font-bold">{t('projects.results')}</h2>
            <ul className="mt-4 space-y-3">
              {project.outcomes.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-ink-soft">
                  <CheckCircle2 size={17} className="mt-1 shrink-0 text-accent" aria-hidden="true" />{L(item)}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </section>
      {!!project.technologies.length && (
        <section id="technologies" tabIndex={-1} className="project-section">
          <Reveal>
            <h2 className="text-xl font-bold">{t('projects.tech')}</h2>
            <p className="mt-3 text-ink-soft"><bdi>{project.technologies.join(' · ')}</bdi></p>
          </Reveal>
        </section>
      )}
      {!!features.length && (
        <section id="features" tabIndex={-1} className="project-section">
          <Reveal>
            <h2 className="text-xl font-bold">{t('projects.features')}</h2>
            <ul className="mt-3 list-disc space-y-2 ps-5 text-ink-soft marker:text-accent">
              {features.map((feature, i) => <li key={i}>{L(feature)}</li>)}
            </ul>
          </Reveal>
        </section>
      )}
      {!!images.length && (
        <section id="gallery" tabIndex={-1} className="project-section">
          <h2 className="text-xl font-bold">{t('projects.images')}</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {images.map((src, i) => (
              <Reveal key={src} delay={(i % 2) * 0.12} className="aspect-video">
                <ProjectImage src={src} alt={L(project.title) + ' — ' + (i + 1)} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
      {!!docs.length && (
        <section id="docs" tabIndex={-1} className="project-section">
          <Reveal>
            <h2 className="text-xl font-bold">{t('projects.docs')}</h2>
            {docs.map(doc => (
              <a key={doc.url} href={doc.url} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-2 text-accent">
                {L(doc.title)}<ExternalLink size={16} aria-hidden="true" />
              </a>
            ))}
          </Reveal>
        </section>
      )}
    </>
  );
}

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const project = id ? getProject(id) : undefined;

  if (!project) {
    return (
      <>
        <PageHeader badge="404" title={t('notfound.title')} subtitle={t('notfound.body')} />
        <main className="pb-24">
          <div className="public-container">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t('projects.back')}
            </Link>
          </div>
        </main>
      </>
    );
  }

  const relevance = (item: Project) =>
    Number(item.category === project.category) * 10 +
    item.technologies.filter(tech => project.technologies.includes(tech)).length;
  const others = projects.filter(p => p.id !== project.id)
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, 3);

  return (
    <>
      <main className="projects-page pb-24 pt-28 sm:pt-32">
        <div className="public-container">
          <Reveal>
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-accent"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" />
              {t('projects.back')}
            </Link>
          </Reveal>

          <div className="mt-5">
            <ProjectShowcase project={project} detail />
          </div>
          <CaseStudy project={project} />

          {!!others.length && (
            <section className="mt-14">
              <Reveal>
                <h2 className="text-2xl font-bold">{t('projects.related')}</h2>
              </Reveal>
              <ProjectGrid items={others} />
            </section>
          )}
        </div>
      </main>
    </>
  );
}
