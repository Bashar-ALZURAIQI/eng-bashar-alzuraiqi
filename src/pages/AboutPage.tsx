import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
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
import { background, biography, milestones, spokenLanguages, technicalSkills } from '@/content/about';
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import './AboutPage.css';

const groupIcon: Record<string, LucideIcon> = {
  code: Code2,
  cpu: Cpu,
  brain: BrainCircuit,
  tool: Wrench,
};

const backgroundIcons = { education: GraduationCap, experience: Briefcase, leadership: HeartHandshake };

const entrance = { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const };
const hidden = { opacity: 0, y: 30 };
const shown = { opacity: 1, y: 0 };

function AboutReveal({ children, className, delay = 0 }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : hidden}
      animate={reduce ? shown : undefined}
      whileInView={shown}
      viewport={{ once: true }}
      transition={reduce ? { duration: 0 } : { ...entrance, delay }}
    >
      {children}
    </motion.div>
  );
}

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
    <div className="about-background grid items-start gap-5 md:grid-cols-2">
      {cards.map(({ id, icon: Icon, rows }, index) => (
        <AboutReveal key={id} delay={(index % 2) * 0.12} className="min-w-0">
          <section className="about-panel about-surface rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-xl bg-accent/10 p-2 text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-semibold">{t('about.' + id)}</h2>
              <SampleLabel />
            </div>
            <ul className="mt-5 space-y-4">
              {rows.map(row => (
                <li key={row.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="font-semibold leading-snug"><bdi>{row.title}</bdi></p>
                    {row.period && <p className="mt-1 text-sm text-ink-soft">{row.detail}</p>}
                  </div>
                  <span className="text-[13px] font-medium tabular-nums text-ink-soft">{row.period || row.detail}</span>
                </li>
              ))}
            </ul>
          </section>
        </AboutReveal>
      ))}
    </div>
  );
}

function TechnicalSkills() {
  const { t, L } = useLanguage();
  return (
    <section className="about-skills mt-14">
      <AboutReveal>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('about.skills')}</h2>
          <SampleLabel />
        </div>
      </AboutReveal>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {technicalSkills.map((group, index) => {
          const Icon = groupIcon[group.icon] ?? Code2;
          return (
            <AboutReveal key={group.id} delay={index * 0.12} className="about-panel about-surface min-w-0 rounded-2xl p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                {L(group.label)}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map(({ name, translation }) => (
                  <li key={name} className="max-w-full rounded-lg bg-surface-800 px-2.5 py-1 text-[13px] leading-relaxed text-ink-soft">
                    <bdi>{translation ? t(translation) : name}</bdi>
                  </li>
                ))}
              </ul>
            </AboutReveal>
          );
        })}
      </div>
    </section>
  );
}

function useJourneyProgress() {
  const track = useRef<HTMLDivElement>(null);
  const centers = useRef<number[]>([]);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const progress = useMotionValue(0);
  const [reached, setReached] = useState(0);

  const update = useCallback(() => {
    const element = track.current;
    if (!element || reduce) return;
    const { top, height } = element.getBoundingClientRect();
    if (!height) return;

    // On tall screens the page can end before the last dot reaches the reading line.
    const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    const distance = Math.max(window.innerHeight * 0.68 - top, height - Math.max(0, remaining));
    progress.set(Math.max(0, Math.min(1, distance / height)));
    const next = centers.current.findIndex(center => center > distance);
    const count = next < 0 ? centers.current.length : next;
    setReached(previous => Math.max(previous, count));
  }, [progress, reduce]);

  useMotionValueEvent(scrollY, 'change', update);
  useLayoutEffect(() => {
    const element = track.current;
    if (!element || reduce) return;
    const nodes = element.querySelectorAll<HTMLElement>('.about-node');
    const measure = () => {
      const top = element.getBoundingClientRect().top;
      centers.current = Array.from(nodes, node => {
        const rect = node.getBoundingClientRect();
        return rect.top + rect.height / 2 - top;
      });
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(document.body);
    element.querySelectorAll('li').forEach(item => observer.observe(item));
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [reduce, update]);

  return { track, progress, reached, reduce };
}

function Timeline() {
  const { t, L } = useLanguage();
  const { track, progress, reached, reduce } = useJourneyProgress();
  return (
    <section className="about-journey mt-14">
      <AboutReveal>
        <h2 className="text-2xl font-bold sm:text-3xl">{t('about.timeline')}</h2>
      </AboutReveal>
      <div ref={track} className="about-track relative mt-7">
        <motion.span aria-hidden="true" className="about-progress" style={{ scaleY: reduce ? 1 : progress }} />
        <ol className="relative space-y-5 lg:space-y-2">
          {milestones.map((entry, index) => (
            <li key={entry.id} data-reached={reduce || index < reached} className="relative ps-8 lg:grid lg:grid-cols-2 lg:gap-20 lg:ps-0">
              <span aria-hidden="true" className="about-node" />
              <motion.div
                initial={reduce ? false : hidden}
                animate={reduce || index < reached ? shown : hidden}
                transition={reduce ? { duration: 0 } : entrance}
                className={index % 2 ? 'lg:col-start-2' : 'lg:col-start-1 lg:text-end'}
              >
                <article className="about-panel card-glow rounded-2xl border border-line bg-surface-900 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display font-bold text-accent">{entry.period}</span>
                    <SampleLabel />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold">{L(entry.title)}</h3>
                  <p className="mt-1 text-sm font-medium text-secondary">{L(entry.place)}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{L(entry.description)}</p>
                  {entry.image && (
                    <img className="mt-4 aspect-video w-full rounded-xl object-cover"
                      src={entry.image.src} alt={L(entry.image.alt)} loading="lazy" />
                  )}
                </article>
              </motion.div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AboutPage() {
  const { t, L } = useLanguage();

  return (
    <main className="about-page pb-16">
      <header className="about-intro relative pb-6 pt-28 sm:pb-8 sm:pt-32">
        <svg aria-hidden="true" viewBox="0 0 500 150" fill="none" stroke="currentColor"
          className="about-traces absolute bottom-0 end-0 w-[62%] max-w-3xl text-accent/60 rtl:-scale-x-100">
          <path d="M500 18H320L270 68H130L64 134M500 88H390L328 150M500 45H352L296 101H165L116 150M500 72H376L326 122H220L192 150" opacity=".5" />
          {['M500 34H338L282 90H130L74 146', 'M500 58H366L314 110H202L162 150'].map((d, i) => (
            <g key={d}>
              <path d={d} />
              <path className="about-pulse" d={d} pathLength="100" strokeDasharray=".1 99.9"
                strokeLinecap="round" strokeWidth="5" strokeDashoffset={i ? -28 : -64} />
            </g>
          ))}
        </svg>
        <AboutReveal className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <h1 className="flex items-center gap-4 font-bold tracking-tight rtl:tracking-normal">{t('about.title')}</h1>
        </AboutReveal>
      </header>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <section className="about-bio mb-7 sm:mb-9">
          <AboutReveal className="rounded-3xl px-5 py-6 sm:px-9 sm:py-8 lg:px-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold sm:text-3xl">{t('about.who')}</h2>
              <p className="flex items-center gap-2 text-sm text-ink-soft">
                <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
                {L(biography.location)}
              </p>
            </div>
            <div className="mt-5 max-w-[86ch] space-y-4">
              <p className="text-lg leading-relaxed sm:text-xl sm:leading-relaxed">{L(biography.summary)}</p>
              {biography.extended && <p className="text-base leading-[1.8] text-ink-soft">{L(biography.extended)}</p>}
            </div>
          </AboutReveal>
        </section>
        <BackgroundGrid />
        <TechnicalSkills />

        <Timeline />
      </div>
    </main>
  );
}
