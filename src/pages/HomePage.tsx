import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  Briefcase,
  Award,
  Users,
  Code2,
  Cpu,
  BrainCircuit,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { useLanguage } from '@/providers/LanguageContext';
import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import { backgroundPeriod } from "@/content/background";
import { skillGroups, education, experience, leadership } from '@/content/experience';
import { achievements, achievementCategories, achievementKindLabels } from '@/content/achievements';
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
    <section id="about-preview" className="relative scroll-mt-20 py-8 sm:py-10">
      <Reveal className="public-container grid gap-4 md:grid-cols-[1fr_2fr] md:gap-10">
        <h2><SectionBadge>{t('about.preview.badge')}</SectionBadge></h2>
        <div>
          <p className="max-w-[76ch] text-base leading-relaxed text-ink-soft sm:text-lg">{L(profile.about)}</p>
          <Link
            to="/about"
            className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent"
          >
            {t('about.preview.more')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

function FeaturedProjects() {
  const { t } = useLanguage();
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const [first, ...others] = featured;

  return (
    <section id="featured" className="relative scroll-mt-20 py-8 sm:py-10">
      <div className="public-container">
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
          <Reveal className="mt-7">
            <ProjectCard project={first} variant="spotlight" />
          </Reveal>
        )}

        {others.length > 0 && (
          <StaggerGroup className="mt-6 grid gap-6 md:grid-cols-2">
            {others.map((p, i) => (
              <StaggerItem key={p.id}>
                <ProjectCard project={p} variant="compact" index={i + 1} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </section>
  );
}

const skillKeys: Record<string, string> = {
  'NLP fundamentals': 'home.nlp',
  'Model evaluation': 'home.model',
  'Docker basics': 'home.docker',
};

function SkillsStrip() {
  const { t, L } = useLanguage();
  const samples = t('home.samples');
  return (
    <section className="relative scroll-mt-20 py-8 sm:py-10">
      <div className="public-container">
        <Reveal>
          <SectionBadge>{t('home.skills.badge')}</SectionBadge>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('home.skills.title')}</h2>
          {samples && <p className="mt-3 max-w-xl text-sm text-ink-dim">{samples}</p>}
        </Reveal>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                        className="rounded-full bg-surface-800 px-2.5 py-0.5 text-xs font-medium text-ink-soft"
                      >
                        {group.details?.[s]?.name ? L(group.details[s].name!) : skillKeys[s] ? t(skillKeys[s]) : <bdi>{s}</bdi>}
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
  const { t, L, lang } = useLanguage();
  const samples = t('home.samples');
  const items = [
    ...education.slice(0, 1).map((e) => ({
      icon: GraduationCap,
      title: L(e.degree),
      meta: backgroundPeriod(e,lang,t("home.present")),
      body: L(e.detail),
    })),
    ...experience.filter(entry=>entry.kind==="experience").slice(0, 1).map((e) => ({
      icon: Briefcase,
      title: L(e.title),
      meta: backgroundPeriod(e,lang,t("home.present")),
      body: L(e.description),
    })),
    ...leadership.slice(0, 1).map((e) => ({
      icon: Users,
      title: L(e.role),
      meta: backgroundPeriod(e,lang,t("home.present")),
      body: L(e.description),
    })),
  ];

  return (
    <section className="relative scroll-mt-20 py-8 sm:py-10">
      <div className="public-container">
        <Reveal>
          <SectionBadge>{t('home.journey.badge')}</SectionBadge>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('home.journey.title')}</h2>
        </Reveal>

        {samples && <p className="mt-2 text-sm text-ink-soft">{samples}</p>}
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {items.map(({ icon: Icon, title, meta, body }, i) => (
            <Reveal key={title} delay={i * 0.07} className="rounded-2xl border border-line bg-surface-900 p-5">
              <div className="flex items-center justify-between gap-2 text-sm text-ink-soft">
                <Icon className="h-5 w-5 text-secondary" aria-hidden="true" />
                <span>{meta.replace('present', t('home.present'))}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold leading-snug">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
            </Reveal>
          ))}
        </div>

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
  const items = [...achievementCategories]
    .sort((a, b) => a.order - b.order)
    .flatMap(({ id }) => achievements.filter(item => item.kind === id).slice(0, 1))
    .slice(0, 3);
  return (
    <section className="relative scroll-mt-20 py-8 sm:py-10">
      <div className="public-container">
        <Reveal>
          <SectionBadge>{t('home.achievements.badge')}</SectionBadge>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('home.achievements.title')}</h2>
        </Reveal>

        <StaggerGroup className="mt-7 grid gap-5 md:grid-cols-3">
          {items.map((a) => (
            <StaggerItem key={a.id}>
              <Link
                to="/achievements"
                className="card-glow group flex h-full flex-col rounded-3xl border border-line bg-surface-900 p-6 transition-transform duration-300 motion-safe:hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-widest text-accent">
                    {L(achievementKindLabels[a.kind])}
                  </span>
                  <span className="text-xs text-ink-dim">{a.year}</span>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold leading-snug transition-colors group-hover:text-accent">
                  {L(a.title)}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
                  {L(a.description)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-dim">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  {a.isDemo ? t('achievements.demo') : L(a.issuer)}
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
        <section className="public-container pb-12 pt-6">
          <Reveal className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-line bg-gradient-to-br from-accent/10 to-violet2/10 p-6 sm:p-8">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold">{t('contact.title')}</h2>
              {t('home.contactNote') && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t('home.contactNote')}</p>}
            </div>
            <Link to="/contact" className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">
              {t('hero.cta.contact')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </Reveal>
        </section>
      </main>
    </>
  );
}
