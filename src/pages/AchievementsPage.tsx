import { useState, type ReactNode } from 'react';
import {
  ChevronLeft, ChevronRight, Landmark,
  ArrowRight, Images, Award, GraduationCap, Trophy, BookOpen, Users, Flag, Search,
  FlaskConical,
  Maximize2,
  type LucideIcon,
} from 'lucide-react';
import { CredentialModal } from '@/components/CredentialModal';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/providers/LanguageContext';
import {
  achievements, galleryPhotos, type GalleryPhoto,
  type Achievement,
  achievementCategories,
  type AchievementCategory,
} from '@/content/achievements';
import { achievementCopy as copy } from '@/content/publicPages';
import './Achievements.css';

const kindIcon: Record<NonNullable<AchievementCategory['icon']>, LucideIcon> = {
  certificate: Award,
  training: GraduationCap,
  trophy: Trophy,
  research: FlaskConical,
  book: BookOpen,
  users: Users,
  flag: Flag,
  images: Images,
};

// Lowercasing a Turkish capital İ can add a combining dot.
const searchText = (text: string) => text.toLowerCase().replace(/\u0307/g, '');
const pageSize = 6;
function Reveal({ children, className, delay = 0 }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className}
      initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1], delay }}>
      {children}
    </motion.div>
  );
}

export function AchievementsPage() {
  const { t, L } = useLanguage();
  const heading = L(copy.heading).split(' ');
  const accent = heading.length > 1 ? heading.pop() : null;
  const [kind, setKind] = useState<string>('all');
  const [selected, setSelected] = useState<Achievement | GalleryPhoto | null>(null);

  const [query, setQuery] = useState('');
  const categories = [...achievementCategories].sort((a, b) => a.order - b.order);
  const term = searchText(query.trim());
  const [page, setPage] = useState(0);
  function selectKind(value: string) {
    setKind(value);
    setPage(0);
  }

  function goToPage(next: number) {
    setPage(next);
    const gallery = document.getElementById('achievement-gallery');
    gallery?.focus({ preventScroll: true });
    gallery?.scrollIntoView();
  }

  const matches = (item: Achievement | GalleryPhoto) =>
    (kind === 'all' || item.kind === kind) &&
    [item.title, item.issuer, item.description].some(field =>
      Object.values(field ?? {}).some(value => searchText(value).includes(term))
    );
  const filtered = achievements.filter(matches);
  const photos = galleryPhotos.filter(matches);
  const photoHeading = L(copy.photos).split(' ');
  const photoAccent = photoHeading.pop();

  const pages = Math.ceil(filtered.length / pageSize);
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <>
      <main className="achievements-page pb-24">
        <header className="relative pb-9 pt-32 sm:pt-36">
          <svg viewBox="0 0 300 150" fill="none" stroke="currentColor" aria-hidden="true"
            className="achievement-traces pointer-events-none absolute end-0 top-20 w-[38%] max-w-xl text-accent/70 rtl:-scale-x-100">
            {['M300 24H194L158 60H94L51 103', 'M300 54H236L201 89H151L113 127'].map(path => (
              <g key={path}>
                <path d={path} />
                <path className="achievement-pulse" d={path} stroke="currentColor" pathLength="100"
                  strokeDasharray=".1 99.9" strokeLinecap="round" strokeWidth="5" />
              </g>
            ))}
          </svg>
          <Reveal className="public-container relative text-center sm:text-start">
            <p className="text-sm font-semibold uppercase tracking-[.2em] text-accent rtl:tracking-normal">{t('nav.achievements')}</p>
            <h1 className="mt-2 text-[clamp(2rem,6vw,5rem)] font-bold leading-tight tracking-tight rtl:tracking-normal">
              {heading.join(' ')}<span className="text-accent">{accent && ' ' + accent}.</span>
            </h1>
            <p className="mt-3 text-ink-soft sm:text-lg">{L(copy.intro)}</p>
          </Reveal>
        </header>
        <div className="public-container">
          <Reveal>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label={t('nav.achievements')} className="flex flex-wrap gap-1 rounded-3xl border border-accent/20">
                {[{ id: 'all', label: null }, ...categories].map(({ id: key, label }) => (
                  <button key={key} type="button" className="achievement-filter rounded-full border border-transparent px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
                    aria-pressed={kind === key} onClick={() => selectKind(key)}>
                    {key === 'gallery' && <Images className="me-2 inline" size={16} aria-hidden="true" />}
                    {label ? L(label) : t('achievements.all')}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-72">
                <Search size={17} className="absolute start-4 top-1/2 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
                <input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(0); }}
                  aria-label={t('achievements.search')} placeholder={t('achievements.search')}
                  className="w-full rounded-full border border-accent/25 bg-surface-900 py-2.5 pe-4 ps-11 text-sm placeholder:text-ink-dim focus:border-accent" />
              </div>
            </div>
          </Reveal>
          <span className="sr-only" role="status">{filtered.length + photos.length} {t('nav.achievements')}</span>
          {!filtered.length && !photos.length && <p role="status" className="py-16 text-center text-ink-soft">{t('achievements.empty')}</p>}

          {!!visible.length && <div id="achievement-gallery" tabIndex={-1} className="mt-8 grid scroll-mt-28 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, i) => {
              const category = categories.find(entry => entry.id === item.kind)!;
              const Icon = category.icon ? kindIcon[category.icon] : Award;
              return (
                <Reveal key={kind + item.id} delay={(i % 3) * 0.1} className="credential-reveal min-w-0">
                  <button type="button" className="credential-card group flex h-full w-full flex-col rounded-3xl p-2 text-start"
                    aria-haspopup="dialog" onClick={() => setSelected(item)}>
                    <span className="relative flex aspect-[2/1] w-full items-center justify-center overflow-hidden rounded-2xl bg-surface-800">
                      {item.image ? (
                        <img src={item.image} alt="" loading="lazy" className={category.icon === 'users'
                          ? 'h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105'
                          : 'h-full w-full object-contain'} />
                      ) : <Icon size={36} className="text-accent" aria-hidden="true" />}
                      <span className="absolute start-2 top-2 inline-flex items-center gap-2 rounded-full bg-black/80 px-3 py-1 text-xs text-white">
                        <Icon size={14} className="text-cyan-300" aria-hidden="true" />{L(category.singular ?? category.label)}
                      </span>
                      <Search className="absolute end-2 top-2 h-9 w-9 rounded-full bg-black/75 p-2 text-white" aria-hidden="true" />
                    </span>
                    <span className="flex w-full flex-1 flex-col gap-2 p-3">
                      <span className="flex items-center justify-between gap-3 text-sm font-bold text-accent">
                        {item.year}
                        {item.isDemo && <span className="credential-sample">{t('achievements.sample')}</span>}
                      </span>
                      <span className="text-lg font-bold leading-snug">{L(item.title)}</span>
                      <span className="flex items-center gap-2 text-sm text-ink-soft">
                        <Landmark size={16} className="shrink-0 text-accent" aria-hidden="true" />{L(item.issuer)}
                      </span>
                      <span className="flex flex-1 items-end gap-3 text-sm leading-relaxed text-ink-soft">
                        <span className="line-clamp-3 self-start">{L(item.description)}</span>
                        <Maximize2 size={16} className="ms-auto shrink-0 text-accent" aria-hidden="true" />
                      </span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>}
          {pages > 1 && (
            <nav aria-label={t('achievements.pages')} className="achievement-pages mt-8 flex flex-wrap justify-center gap-2">
              <button disabled={!page} onClick={() => goToPage(page - 1)} aria-label={t('achievements.previous')}>
                <ChevronLeft size={18} className="rtl:rotate-180" />
              </button>
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} aria-current={i === page ? 'page' : undefined} onClick={() => goToPage(i)}>{i + 1}</button>
              ))}
              <button disabled={page === pages - 1} onClick={() => goToPage(page + 1)} aria-label={t('achievements.next')}>
                <ChevronRight size={18} className="rtl:rotate-180" />
              </button>
            </nav>
          )}
          {!!photos.length && (
            <section id="photos" tabIndex={-1} className="photo-section mt-9 scroll-mt-28 rounded-3xl border border-accent/50 p-4 sm:p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Images className="h-14 w-14 shrink-0 rounded-2xl bg-accent/10 p-3 text-accent" aria-hidden="true" />
                  <div>
                    <h2 className="text-2xl font-bold sm:text-3xl">{photoHeading.join(' ')} <span className="text-accent">{photoAccent}.</span></h2>
                    <p className="mt-1 text-sm text-ink-soft">{L(copy.photoIntro)}</p>
                  </div>
                </div>
                {kind === 'all' && (
                  <button className="photo-all flex items-center gap-2 rounded-full border border-accent/50 px-5 py-2 text-sm hover:bg-accent/10"
                    onClick={() => {
                      selectKind('gallery');
                      setQuery('');
                      requestAnimationFrame(() => {
                        const section = document.getElementById('photos');
                        section?.focus({ preventScroll: true });
                        section?.scrollIntoView();
                      });
                    }}>
                    {t('achievements.allPhotos')}<ArrowRight size={16} className="rtl:rotate-180" />
                  </button>
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {(kind === 'all' ? photos.slice(0, 3) : photos).map((item, i) => (
                  <Reveal key={item.id} delay={(i % 3) * .1}>
                    <button type="button" onClick={() => setSelected(item)} aria-haspopup="dialog"
                      className="photo-card credential-card group flex h-full w-full flex-col overflow-hidden rounded-2xl text-start">
                      <img className="aspect-video w-full object-cover" src={item.image} alt="" loading="lazy" />
                      <span className="flex w-full flex-1 flex-col gap-2 p-4">
                        <span className="font-bold text-accent">{L(item.title)}</span>
                        <span className="text-sm text-ink-soft">{L(item.description)}</span>
                        {item.isDemo && <span className="credential-sample mt-auto">{t('achievements.photoDemo')}</span>}
                      </span>
                    </button>
                  </Reveal>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <AnimatePresence>
        {selected && <CredentialModal item={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </>
  );
}
