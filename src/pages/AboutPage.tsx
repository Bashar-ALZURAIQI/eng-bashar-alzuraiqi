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
import { useLanguage } from '@/providers/LanguageContext';
import { background, biography, spokenLanguages, technicalSkills } from '@/content/about';
import { journey } from '@/content/experience';
import { Reveal, SectionBadge } from '@/components/Reveal';
import './AboutPage.css';

const groupIcon: Record<string, LucideIcon> = {
  code: Code2,
  cpu: Cpu,
  brain: BrainCircuit,
  tool: Wrench,
};

const backgroundIcons = { education: GraduationCap, experience: Briefcase, leadership: HeartHandshake };

function SampleLabel() {
  const { t } = useLanguage();
  return <span className="about-sample">{t('about.demo')}</span>;
}

function BackgroundGrid() {
  const { t, L } = useLanguage();
  const cards = [
    ...background.map(({ id, entries }) => ({
      id,
      icon: backgroundIcons[id],
      rows: entries.map(entry => ({
        id: entry.id,
        title: L(entry.title),
        detail: L(entry.place),
        period: entry.period.replace('present', t('home.present')),
      })),
    })),
    {
      id: 'languages',
      icon: Languages,
      rows: spokenLanguages.map(({ label, level }) => ({
        id: label, title: label, detail: L(level), period: '',
      })),
    },
  ];

  return (
    <div className="about-background grid gap-5 md:grid-cols-2">
      {cards.map(({ id, icon: Icon, rows }, index) => (
        <Reveal key={id} delay={(index % 2) * 0.06} className="min-w-0">
          <section className="about-panel card-glow h-full rounded-3xl border border-line bg-surface-900 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-xl bg-accent/10 p-2.5 text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-semibold">{t('about.' + id)}</h2>
              <SampleLabel />
            </div>
            <ul className="mt-4 divide-y divide-line">
              {rows.map(row => (
                <li key={row.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3 last:pb-0">
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="font-medium"><bdi>{row.title}</bdi></p>
                    {row.period && <p className="mt-1 text-sm text-ink-soft">{row.detail}</p>}
                  </div>
                  <span className="text-sm text-ink-soft">{row.period || row.detail}</span>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      ))}
    </div>
  );
}

function TechnicalSkills() {
  const { t, L } = useLanguage();
  return (
    <section className="about-skills mt-14">
      <Reveal>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('about.skills')}</h2>
          <SampleLabel />
        </div>
      </Reveal>
      <Reveal className="mt-6 grid gap-7 rounded-3xl border border-line bg-surface-900 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
        {technicalSkills.map(group => {
          const Icon = groupIcon[group.icon] ?? Code2;
          return (
            <div key={group.id}>
              <h3 className="flex items-center gap-2 font-semibold">
                <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                {L(group.label)}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map(({ name, translation }) => (
                  <li key={name} className="rounded-lg border border-line bg-surface-800 px-2.5 py-1 text-sm text-ink-soft">
                    <bdi>{translation ? t(translation) : name}</bdi>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </Reveal>
    </section>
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
  const { t, L } = useLanguage();


  return (
    <>
      <main className="about-page pb-16">
        <header className="about-intro relative overflow-hidden border-b border-line pb-8 pt-32 sm:pb-10 sm:pt-36">
          <svg aria-hidden="true" viewBox="0 0 500 150" fill="none" stroke="currentColor"
            className="absolute bottom-0 end-0 w-[55%] max-w-xl text-accent/35 rtl:-scale-x-100">
            <path d="M500 24H338l-62 62H94l-54 54H0M500 54H368l-52 52H191l-44 44M500 85H397l-34 34h-94l-31 31" />
            {[[276,86],[191,106],[397,85]].map(([x,y]) => (
              <circle key={x} cx={x} cy={y} r="4" className="fill-accent" />
            ))}
          </svg>
          <Reveal className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <h1 className="text-4xl font-bold sm:text-5xl">{t('about.title')}</h1>
          </Reveal>
        </header>
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <section className="py-10 sm:py-12">
            <Reveal className="grid gap-6 lg:grid-cols-[1fr_3fr]">
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">{t('about.who')}</h2>
                <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
                  <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
                  {L(biography.location)}
                </p>
              </div>
              <div className="space-y-4 border-s-2 border-accent/40 ps-5 sm:ps-7">
                <p className="text-lg leading-relaxed sm:text-xl sm:leading-relaxed">{L(biography.summary)}</p>
                {biography.extended && <p className="text-base leading-7 text-ink-soft">{L(biography.extended)}</p>}
              </div>
            </Reveal>
          </section>
          <BackgroundGrid />
          <TechnicalSkills />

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
