import { motion } from 'framer-motion';
import {
  GraduationCap,
  Briefcase,
  HeartHandshake,
  Code2,
  Cpu,
  BrainCircuit,
  Wrench,
  Languages,
  MapPin,
  type LucideIcon,
} from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';
import { profile } from '@/content/profile';
import {
  skillGroups,
  education,
  experience,
  leadership,
  journey,
} from '@/content/experience';
import { Reveal, SectionBadge } from '@/components/Reveal';
import { PageHeader } from '@/sections/Hero';

const groupIcon: Record<string, LucideIcon> = {
  code: Code2,
  cpu: Cpu,
  brain: BrainCircuit,
  tool: Wrench,
};

function BentoCell({
  children,
  className = '',
  wide = false,
  tall = false,
}: {
  children: React.ReactNode;
  className?: string;
  wide?: boolean;
  tall?: boolean;
}) {
  return (
    <div
      className={`card-glow group relative overflow-hidden rounded-3xl border border-line bg-surface-900 p-6 transition-transform duration-300 hover:-translate-y-1 ${wide ? 'md:col-span-2' : ''} ${tall ? 'row-span-2' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

function Timeline() {
  const { L } = useLanguage();
  return (
    <div className="relative mt-10">
      <div
        aria-hidden="true"
        className="absolute bottom-0 start-[19px] top-0 w-px bg-line sm:start-1/2 sm:translate-x-px"
      />
      <ol className="space-y-8">
        {journey.map((entry, i) => {
          const leftSide = i % 2 === 0;
          return (
            <li key={entry.id} className="relative sm:grid sm:grid-cols-2 sm:gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className={leftSide ? 'sm:col-start-1 sm:pe-4 sm:text-end' : 'sm:col-start-2 sm:ps-4'}
              >
                <div className="card-glow rounded-2xl border border-line bg-surface-900 p-5">
                  <span className="inline-block rounded-full bg-accent/10 px-3 py-0.5 text-xs font-bold text-accent">
                    {entry.period}
                  </span>
                  <h3 className="mt-2.5 font-display text-base font-semibold leading-snug">
                    {L(entry.title)}
                  </h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-ink-dim">
                    {L(entry.place)}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{L(entry.description)}</p>
                </div>
              </motion.div>
              <span
                aria-hidden="true"
                className="absolute start-[13px] top-6 h-3 w-3 rounded-full border-2 border-accent bg-surface-950 sm:start-1/2 sm:-translate-x-1/2"
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function AboutPage() {
  const { t, L, lang } = useLanguage();
  const spokenLanguages = [
    { label: 'العربية', level: { en: 'Native', ar: 'اللغة الأم', tr: 'Ana dil' } },
    { label: 'English', level: { en: 'Professional', ar: 'احترافي', tr: 'Profesyonel' } },
    { label: 'Türkçe', level: { en: 'Conversational', ar: 'محادثة', tr: 'Konuşma' } },
  ];

  return (
    <>
      <PageHeader badge={t('about.preview.badge')} title={t('about.title')} />
      <main className="pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* Bento grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Bio — wide cell */}
            <Reveal className="md:col-span-2 lg:col-span-2">
              <BentoCell wide>
                <SectionBadge>{t('about.preview.badge')}</SectionBadge>
                <p className="mt-4 text-base leading-[1.75] text-ink-soft sm:text-lg">
                  {L(profile.aboutExtended)}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-ink-dim">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
                    {L(profile.location)}
                  </span>
                </div>
              </BentoCell>
            </Reveal>

            {/* Languages */}
            <Reveal delay={0.08}>
              <BentoCell>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <Languages className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display font-semibold">{t('lang.label')}</h3>
                <ul className="mt-3 space-y-2.5">
                  {spokenLanguages.map((l) => (
                    <li key={l.label} className="flex items-center justify-between text-sm">
                      <span className="font-medium text-ink-soft">{l.label}</span>
                      <span className="text-xs text-ink-dim">{L(l.level)}</span>
                    </li>
                  ))}
                </ul>
              </BentoCell>
            </Reveal>

            {/* Skills */}
            <Reveal delay={0.12}>
              <BentoCell>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Code2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display font-semibold">{t('about.skills')}</h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {skillGroups.flatMap((g) => g.skills.slice(0, 3)).map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-surface-800 px-2.5 py-1 text-[11px] font-medium text-ink-soft"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </BentoCell>
            </Reveal>

            {/* Education compact */}
            <Reveal delay={0.16}>
              <BentoCell>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display font-semibold">{t('about.education')}</h3>
                <ul className="mt-3 space-y-3">
                  {education.map((e) => (
                    <li key={e.id}>
                      <p className="text-sm font-semibold leading-snug text-ink">{L(e.degree)}</p>
                      <p className="text-xs text-ink-dim">
                        {e.period} · {L(e.school)}
                      </p>
                    </li>
                  ))}
                </ul>
              </BentoCell>
            </Reveal>

            {/* Experience compact */}
            <Reveal delay={0.2}>
              <BentoCell>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display font-semibold">{t('about.experience')}</h3>
                <ul className="mt-3 space-y-3">
                  {experience.slice(0, 2).map((e) => (
                    <li key={e.id}>
                      <p className="text-sm font-semibold leading-snug text-ink">{L(e.title)}</p>
                      <p className="text-xs text-ink-dim">{e.period}</p>
                    </li>
                  ))}
                </ul>
              </BentoCell>
            </Reveal>

            {/* Leadership */}
            <Reveal delay={0.24} className="md:col-span-2 lg:col-span-1">
              <BentoCell>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet2/10 text-violet2">
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display font-semibold">{t('about.leadership')}</h3>
                <ul className="mt-3 space-y-3">
                  {leadership.map((l) => (
                    <li key={l.id}>
                      <p className="text-sm font-semibold leading-snug text-ink">{L(l.role)}</p>
                      <p className="text-xs text-ink-dim">
                        {l.period} · {L(l.org)}
                      </p>
                    </li>
                  ))}
                </ul>
              </BentoCell>
            </Reveal>

            {/* Skill groups with icons — wide bottom cell */}
            <Reveal delay={0.28} className="md:col-span-2 lg:col-span-3">
              <BentoCell wide>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {skillGroups.map((group) => {
                    const Icon = groupIcon[group.icon] ?? Code2;
                    return (
                      <div key={group.id}>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <h4 className="font-display text-sm font-semibold">{L(group.label)}</h4>
                        </div>
                        <ul className="mt-3 space-y-1">
                          {group.skills.map((s) => (
                            <li key={s} className="text-xs text-ink-soft">
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </BentoCell>
            </Reveal>
          </div>

          {/* Timeline */}
          <section className="py-20">
            <Reveal>
              <SectionBadge>{t('about.preview.badge')}</SectionBadge>
              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('about.timeline')}</h2>
            </Reveal>
            <Timeline />
          </section>
        </div>
      </main>
    </>
  );
}
