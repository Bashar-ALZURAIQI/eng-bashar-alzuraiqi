import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  Briefcase,
  Award,
  FlaskConical,
  Code2,
  Cpu,
  BrainCircuit,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';
import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import { skillGroups, education, experience } from '@/content/experience';
import { achievements } from '@/content/achievements';
import { Reveal, StaggerGroup, StaggerItem, SectionBadge } from '@/components/Reveal';
import { ProjectCard } from '@/components/ProjectCard';
import { Hero } from '@/sections/Hero';

const groupIcon: Record<string, LucideIcon> = {
  code: Code2,
  cpu: Cpu,
  brain: BrainCircuit,
  tool: Wrench,
};

function AboutPreview() {
  const { t, L } = useLanguage();
  return (
    <section id="about-preview" className="relative py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl items-stretch gap-8 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <SectionBadge>{t('about.preview.badge')}</SectionBadge>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{L(profile.role)}</h2>
          <p className="mt-5 text-base leading-[1.75] text-ink-soft">{L(profile.about)}</p>
          <Link
            to="/about"
            className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent"
          >
            {t('about.preview.more')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative h-full overflow-hidden rounded-3xl border border-line p-7">
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(140deg, rgb(var(--c-accent) / 0.14), rgb(var(--c-violet) / 0.12) 55%, transparent)',
              }}
            />
            <div className="relative">
              <FlaskConical className="h-5 w-5 text-secondary" aria-hidden="true" />
              <p className="mt-4 font-display text-lg font-semibold leading-snug">
                {t('home.achievements.title')}
              </p>
              <ul className="mt-4 space-y-2.5">
                {achievements.slice(0, 3).map((a) => (
                  <li key={a.id} className="flex items-center gap-3 text-sm text-ink-soft">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    <span className="line-clamp-1">{L(a.title)}</span>
                    <span className="ms-auto shrink-0 text-xs text-ink-dim">{a.year}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/achievements"
                className="group mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary"
              >
                {t('home.achievements.cta')}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function FeaturedProjects() {
  const { t } = useLanguage();
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const [first, ...others] = featured;

  return (
    <section id="featured" className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionBadge>{t('home.featured.badge')}</SectionBadge>
              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('home.featured.title')}</h2>
            </div>
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-accent"
            >
              {t('home.featured.cta')}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
            </Link>
          </div>
        </Reveal>

        {/* Spotlight: first project spans wide */}
        {first && (
          <Reveal className="mt-10">
            <ProjectCard project={first} />
          </Reveal>
        )}

        {others.length > 0 && (
          <StaggerGroup className="mt-6 grid gap-6 sm:grid-cols-2">
            {others.map((p, i) => (
              <StaggerItem key={p.id}>
                <ProjectCard project={p} index={i + 1} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </section>
  );
}

function SkillsStrip() {
  const { t, L } = useLanguage();
  return (
    <section className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionBadge>{t('home.skills.badge')}</SectionBadge>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('home.skills.title')}</h2>
          <p className="mt-3 max-w-xl text-sm text-ink-dim">{t('skills.legend')}</p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((group, gi) => {
            const Icon = groupIcon[group.icon] ?? Code2;
            return (
              <Reveal key={group.id} delay={gi * 0.06}>
                <div className="card-glow h-full rounded-3xl border border-line bg-surface-900 p-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3.5 font-display text-sm font-semibold">{L(group.label)}</h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {group.skills.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-surface-800 px-2.5 py-0.5 text-[11px] font-medium text-ink-soft"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-6 text-center">
          <Link
            to="/about"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-accent"
          >
            {t('home.skills.cta')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function JourneyHighlights() {
  const { t, L } = useLanguage();
  const items = [
    ...education.slice(0, 1).map((e) => ({
      icon: GraduationCap,
      title: L(e.degree),
      meta: e.period,
      body: L(e.detail),
    })),
    ...experience.slice(0, 2).map((e) => ({
      icon: Briefcase,
      title: L(e.title),
      meta: e.period,
      body: L(e.description),
    })),
  ];

  return (
    <section className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionBadge>{t('home.journey.badge')}</SectionBadge>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('home.journey.title')}</h2>
        </Reveal>

        <ol className="relative mt-10 space-y-0 border-s border-line">
          {items.map(({ icon: Icon, title, meta, body }, i) => (
            <Reveal key={title} delay={i * 0.07}>
              <li className="relative flex gap-5 pb-8 ps-8 last:pb-0">
                <span
                  aria-hidden="true"
                  className="absolute -start-[9px] top-0 flex h-[18px] w-[18px] items-center justify-center rounded-full border border-accent/60 bg-surface-950"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                <div className="flex-1 rounded-2xl border border-line bg-surface-900 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-secondary" aria-hidden="true" />
                      <h3 className="font-display text-base font-semibold leading-snug">{title}</h3>
                    </div>
                    <span className="text-xs font-medium text-ink-dim">{meta}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-dim">{body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-6 text-center">
          <Link
            to="/about"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-accent"
          >
            {t('home.journey.cta')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function AchievementsHighlights() {
  const { t, L } = useLanguage();
  const items = achievements.slice(0, 3);
  return (
    <section className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionBadge>{t('home.achievements.badge')}</SectionBadge>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('home.achievements.title')}</h2>
        </Reveal>

        <StaggerGroup className="mt-10 grid gap-5 md:grid-cols-3">
          {items.map((a) => (
            <StaggerItem key={a.id}>
              <Link
                to="/achievements"
                className="card-glow group flex h-full flex-col rounded-3xl border border-line bg-surface-900 p-6 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-widest text-accent">
                    {a.kind}
                  </span>
                  <span className="text-xs text-ink-dim">{a.year}</span>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold leading-snug transition-colors group-hover:text-accent">
                  {L(a.title)}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-dim line-clamp-2">
                  {L(a.description)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-dim">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  {L(a.issuer)}
                </span>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <Reveal className="mt-6 text-center">
          <Link
            to="/achievements"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-accent"
          >
            {t('home.achievements.cta')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function HomePage() {
  const { t } = useLanguage();
  return (
    <>
      <Hero />
      <main>
        <AboutPreview />
        <FeaturedProjects />
        <SkillsStrip />
        <JourneyHighlights />
        <AchievementsHighlights />
        <div className="mx-auto max-w-6xl px-5 pb-14 sm:px-8">
          <p className="rounded-2xl border border-dashed border-line bg-surface-900/50 p-3.5 text-center text-xs leading-relaxed text-ink-dim">
            {t('home.demoNote')}
          </p>
        </div>
      </main>
    </>
  );
}
