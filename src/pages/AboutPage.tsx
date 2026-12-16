import { HeroSocials } from '@/components/HeroSocials';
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
import { backgroundPeriod } from '@/content/background';
import { projectLink } from '@/content/projectLinks';
import { background, biography, journeyCategories, journeyManaged, milestones, spokenLanguages, technicalSkills } from '@/content/about';
import { journeyYear } from '@/content/journey';
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import './AboutPage.css';

const groupIcon: Record<string, LucideIcon> = {
  code: Code2,
  cpu: Cpu,
  brain: BrainCircuit,
  tool: Wrench,
};

const backgroundIcons:Record<string,LucideIcon> = { education: GraduationCap, experience: Briefcase, leadership: HeartHandshake };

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
  const { t, L, lang } = useLanguage();
  const cards = [
    ...background.map(({ id, entries, label }) => ({
      id,
      heading: label ? L(label) : t('about.'+id),
      icon: backgroundIcons[id] ?? HeartHandshake,
      rows: entries.map(entry => ({
        id: entry.id,
        title: L(entry.title),
        detail: L(entry.place),
        period: backgroundPeriod(entry,lang,t('home.present')),
        image: entry.image,
        location: entry.location ? L(entry.location) : '',
        specialization: entry.specialization ? L(entry.specialization) : '',
        website: projectLink(entry.website),
        demo: entry.isDemo,
      })),
    })),
    {
      id: 'languages', heading:t('about.languages'),
      icon: Languages,
      rows: spokenLanguages.map(({ label, level, name, native_name, proficiency, demo }) => ({
        id: label, title: name ? L(name) : label,
        detail: [native_name, proficiency==='native'?({en:'Native',ar:'اللغة الأم',tr:'Ana dil'}[lang]):proficiency, L(level)].filter(Boolean).join(' · '),
        period: '', image:undefined, location:'',specialization:'',website:undefined,demo,
      })),
    },
  ];

  return (
    <div id="background" className="about-background grid items-start gap-6 md:grid-cols-2 lg:gap-x-10">
      {cards.filter(card=>card.rows.length>0).map(({ id, icon: Icon, rows, heading }, index) => (
        <AboutReveal key={id} delay={(index % 2) * 0.12} className="min-w-0">
          <section className="about-panel about-surface rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-xl bg-accent/10 p-2.5 text-accent">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="min-w-0 break-words text-xl font-bold sm:text-2xl">{heading}</h2>
              {!id.startsWith('custom-')&&<SampleLabel />}
            </div>
            <ul className="mt-5 space-y-4">
              {rows.map(row => (
                <li key={row.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  {row.image?.src&&<img src={row.image.src} alt="" className="h-8 w-8 object-contain" loading="lazy"/>}
                  <div className="min-w-0 flex-1 basis-40 break-words">
                    <p className="font-semibold leading-snug"><bdi>{row.title}</bdi></p>
                    {(row.period || row.website) && <p className="mt-1 text-sm text-ink-soft">
                      {row.website?<a href={row.website} target="_blank" rel="noopener noreferrer">{row.detail}</a>:row.detail}
                    </p>}
                    {(row.specialization||row.location)&&<p className="mt-1 text-sm text-ink-soft">
                      {[row.specialization,row.location].filter(Boolean).join(' · ')}
                    </p>}
                    {row.demo&&<SampleLabel/>}
                  </div>
                  {(row.period || !row.website) && <span className="text-sm font-medium tabular-nums text-ink-soft">{row.period || row.detail}</span>}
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
          <h2 className="text-3xl font-bold sm:text-4xl">{t('about.skills')}</h2>
          <SampleLabel />
        </div>
      </AboutReveal>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {technicalSkills.map((group, index) => {
          const Icon = groupIcon[group.icon] ?? Code2;
          return (
            <AboutReveal key={group.id} delay={index * 0.12} className="about-skill-group about-panel about-surface min-w-0 rounded-2xl p-5">
              <h3 className="flex items-center gap-2 text-lg font-bold text-accent">
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {L(group.label)}
              </h3>
              <ul className="mt-3 text-[15px] leading-7 text-ink-soft">
                {group.skills.map(({ name, translation, detail }) => (
                  <li key={name} className="inline">
                    <bdi>{detail?.name ? L(detail.name) : translation ? t(translation) : name}</bdi>
                    {detail?.logo && <img className="inline-block size-4 object-contain ms-1" src={detail.logo} alt="" referrerPolicy="no-referrer"/>}
                    {detail?.proficiency && <span className="ms-1">· {L(detail.proficiency)}</span>}
                    {detail?.demo && <span className="ms-1">· {t('about.demo')}</span>}
                    {detail?.description && <span className="block">{L(detail.description)}</span>}
                    {detail?.website && projectLink(detail.website) && <a className="block underline" href={projectLink(detail.website)} rel="noreferrer">{projectLink(detail.website)}</a>}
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
  const { t, L, lang } = useLanguage();
  const [category,setCategory]=useState('');
  const available=journeyCategories.filter(c=>milestones.some(m=>m.journey_category===c.id));
  const shownMilestones=milestones.filter(m=>!category||m.journey_category===category);
  const copy=(en:string,ar:string,tr:string)=>({en,ar,tr}[lang]);
  const { track, progress, reached, reduce } = useJourneyProgress();
  return (
    <section className="about-journey mt-14" id="journey">
      <AboutReveal>
        <h2 className="text-3xl font-bold sm:text-4xl">{t('about.timeline')}</h2>
        <p className="mt-2 text-ink-soft">{t('about.story')}</p>
      </AboutReveal>
      {available.length>0&&<div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={copy('Journey categories','فئات الرحلة','Yolculuk kategorileri')}>
        <button className="rounded-lg border border-line px-3 py-2 aria-pressed:bg-accent/15" aria-pressed={!category} onClick={()=>setCategory('')}>{copy('All','الكل','Tümü')}</button>
        {available.map(c=><button key={c.id} className="rounded-lg border border-line px-3 py-2 aria-pressed:bg-accent/15" aria-pressed={category===c.id} onClick={()=>setCategory(c.id)}>{L(c.label)}</button>)}
      </div>}
      <div ref={track} className="about-track relative mt-7">
        <motion.span aria-hidden="true" className="about-progress" style={{ scaleY: reduce ? 1 : progress }} />
        <ol className="relative space-y-5 lg:space-y-2">
          {shownMilestones.map((entry, index) => (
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
                    <span className="font-display font-bold text-accent">{backgroundPeriod(entry,lang,t('home.present'))}</span>
                    {!journeyManaged&&<SampleLabel />}
                    {entry.journey_featured&&<span className="text-sm text-accent">{copy('Featured','مميزة','Öne çıkan')}</span>}
                  </div>
                  {journeyManaged&&journeyYear(entry)&&(!index||journeyYear(entry)!==journeyYear(shownMilestones[index-1]))&&<div className="mt-2 text-sm text-ink-soft">{journeyYear(entry)}</div>}
                  <h3 className="mt-3 text-lg font-semibold">{L(entry.title)}</h3>
                  <p className="mt-1 text-sm font-medium text-secondary">{L(entry.place)}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{L(entry.description)}</p>
                  {entry.location&&<p className="text-sm text-ink-soft">{L(entry.location)}</p>}
                  {entry.journey_detail&&<p className="mt-2 text-sm text-ink-soft">{L(entry.journey_detail)}</p>}
                  {entry.related&&<a className="mt-3 inline-block text-accent underline" href={entry.related.href}>{L(entry.related.title)}</a>}
                  {projectLink(entry.website)&&<a className="ms-2 text-accent underline" href={projectLink(entry.website)} rel="noreferrer">{copy('External link','رابط خارجي','Harici bağlantı')}</a>}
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

  const title = t('about.title').split(' ');
  const accent = title.length > 1 ? title.pop() : null;

  return (
    <main className="about-page pb-16">
      <header className="about-intro relative pb-8 pt-28 sm:pb-12 sm:pt-40">
        <svg aria-hidden="true" viewBox="0 0 280 156" fill="none" stroke="currentColor"
          className="about-traces absolute bottom-0 end-0 w-[42%] max-w-xl text-accent/50 rtl:-scale-x-100">
          {['M280 21H200L165 56H120L80 96H20', 'M280 44H220L180 84H140L100 124'].map((d, i) => (
            <g key={d}>
              <path d={d} />
              <path className="about-pulse" d={d} pathLength="100" strokeDasharray=".1 99.9"
                strokeLinecap="round" strokeWidth="5" strokeDashoffset={i ? -28 : -64} />
            </g>
          ))}
        </svg>
        <AboutReveal className="relative public-container">
          <p className="about-kicker flex items-center gap-3 text-xs font-medium text-accent rtl:tracking-normal">{t('about.kicker')}</p>
          <h1 className="mt-2 font-bold tracking-tight rtl:tracking-normal">
            {title.join(' ')}<span className="text-accent">{accent && ' ' + accent}.</span>
          </h1>
          <p className="mt-2 text-sm text-ink-soft sm:text-lg">{t('about.focus')}</p>
        </AboutReveal>
      </header>
      <div className="public-container">
        <section className="about-bio mb-7 sm:mb-12">
          <AboutReveal className="relative rounded-3xl px-5 py-6 sm:px-10 sm:py-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold sm:text-3xl">{t('about.who')}</h2>
              <p className="flex items-center gap-2 text-sm text-ink-soft">
                <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
                {L(biography.location)}
              </p>
            </div>
            <div className="mt-4 space-y-3 text-pretty">
              <p className="text-lg leading-relaxed sm:text-[1.1875rem] sm:leading-relaxed">{L(biography.summary)}</p>
              {biography.extended && <p className="text-base leading-7 text-ink-soft">{L(biography.extended)}</p>}
            </div>
          </AboutReveal>
          <HeroSocials placement="about" />
        </section>
        <BackgroundGrid />
        <TechnicalSkills />

        <Timeline />
      </div>
    </main>
  );
}
