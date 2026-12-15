import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Target,
  Lightbulb,
  UserCheck,
  Images,
} from 'lucide-react';
import { useLanguage } from '@/providers/LanguageContext';
import { getProject, projects, type Project } from '@/content/projects';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal } from '@/components/Reveal';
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
  return (
    <div className="mt-12 space-y-10">
      <Reveal>
        <h2 className="text-xl font-semibold">Overview</h2>
        <p className="mt-4 text-base leading-[1.8] text-ink-soft">{L(project.description)}</p>
      </Reveal>

      {project.problem && (
        <CaseSection icon={Target} title={t('projects.problem')} body={L(project.problem)} accent="accent" />
      )}
      {project.solution && (
        <CaseSection
          icon={Lightbulb}
          title={t('projects.solution')}
          body={L(project.solution)}
          accent="secondary"
        />
      )}
      {project.contributions && (
        <CaseSection
          icon={UserCheck}
          title={t('projects.contributions')}
          body={L(project.contributions)}
          accent="violet2"
        />
      )}

      {project.screenshots && project.screenshots.length > 0 && (
        <Reveal>
          <section>
            <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold">
              <Images className="h-5 w-5 text-accent" aria-hidden="true" />
              {t('projects.gallery')}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {project.screenshots.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`${L(project.title)} — ${i + 1}`}
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-2xl border border-line object-cover"
                />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section>
          <h2 className="text-xl font-semibold">{t('projects.outcomes')}</h2>
          <ul className="mt-4 space-y-3">
            {project.outcomes.map((o, i) => (
              <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-ink-soft">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                {L(o)}
              </li>
            ))}
          </ul>
        </section>
      </Reveal>
    </div>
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

  const others = projects.filter((p) => p.id !== project.id).slice(0, 3);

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

          {project.imageAlt && (
            <Reveal className="mt-14">
              <img
                src={project.imageAlt}
                alt=""
                loading="lazy"
                className="aspect-[21/9] w-full rounded-3xl border border-line object-cover"
              />
            </Reveal>
          )}

          <section className="mt-20">
            <Reveal>
              <h2 className="text-2xl font-semibold">{t('projects.related')}</h2>
            </Reveal>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p, i) => (
                <ProjectCard key={p.id} project={p} index={i} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
