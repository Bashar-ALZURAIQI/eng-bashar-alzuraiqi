import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Github,
  CheckCircle2,
  FlaskConical,
  Target,
  Lightbulb,
  UserCheck,
  Images,
} from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';
import { getProject, projects, type Project } from '@/content/projects';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal } from '@/components/Reveal';
import { PageHeader } from '@/sections/Hero';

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
  const { t, L } = useLanguage();
  const project = id ? getProject(id) : undefined;

  if (!project) {
    return (
      <>
        <PageHeader badge="404" title={t('notfound.title')} subtitle={t('notfound.body')} />
        <main className="pb-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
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
      <PageHeader
        badge={`${t('nav.projects')} · ${project.year}`}
        title={L(project.title)}
        subtitle={L(project.summary)}
      />

      <main className="pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-accent"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" />
              {t('projects.back')}
            </Link>
          </Reveal>

          <Reveal className="mt-8">
            <div className="relative overflow-hidden rounded-3xl border border-line">
              <img
                src={project.image}
                alt=""
                className="aspect-[21/9] w-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-950/60 to-transparent" />
              {project.isDemo && (
                <span className="absolute start-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-surface-950/80 px-3 py-1.5 text-xs font-medium text-amber-300 backdrop-blur">
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('projects.demo')}
                </span>
              )}
            </div>
          </Reveal>

          <div className="mt-12 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
            <CaseStudy project={project} />

            <aside className="space-y-6">
              <Reveal>
                <div className="card-glow rounded-3xl border border-line bg-surface-900 p-7">
                  <h3 className="font-display font-semibold">{t('projects.tech')}</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-surface-800 px-3 py-1.5 text-xs font-medium text-ink-soft"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>

              {(project.repoUrl || project.demoUrl) && (
                <Reveal>
                  <div className="flex flex-col gap-3">
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-surface-950 transition-transform hover:scale-[1.02] active:scale-95"
                      >
                        <Github className="h-4 w-4" aria-hidden="true" />
                        {t('projects.repo')}
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        Live demo
                      </a>
                    )}
                  </div>
                </Reveal>
              )}
            </aside>
          </div>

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
