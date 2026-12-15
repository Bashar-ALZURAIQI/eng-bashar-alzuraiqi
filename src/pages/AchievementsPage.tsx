import { useEffect, useState } from 'react';
import {
  ChevronLeft, ChevronRight, Landmark,
  Award, GraduationCap, Trophy, BookOpen, Users, Flag, Search,
  ExternalLink,
  ShieldCheck,
  FlaskConical,
  Download,
  Maximize2,
  X,
  ImageOff,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '@/providers/LanguageContext';
import {
  achievements,
  achievementKindLabels,
  type Achievement,
  type AchievementKind,
} from '@/content/achievements';
import { Reveal } from '@/components/Reveal';
import './Achievements.css';

const kindIcon: Record<AchievementKind, LucideIcon> = {
  certificate: Award,
  training: GraduationCap,
  award: Trophy,
  research: FlaskConical,
  publication: BookOpen,
  conference: Users,
  leadership: Flag,
};

const pageSize = 6;
const categories = (Object.keys(kindIcon) as AchievementKind[]).map(kind => ({
  kind,
  Icon: kindIcon[kind],
  label: 'achievements.' + (kind === 'research' ? 'researchCategory' : kind),
  count: achievements.filter(item => item.kind === kind).length,
})).filter(category => category.count > 0);

function CredentialModal({
  item,
  onClose,
}: {
  item: Achievement;
  onClose: () => void;
}) {
  const { t, L } = useLanguage();
  const Icon = kindIcon[item.kind];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={L(item.title)}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-line bg-surface-900 p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label={t('achievements.close')}
          className="absolute end-4 top-4 rounded-full border border-line p-2 text-ink-soft transition-colors hover:text-accent"
        >
          <X className="h-4 w-4" />
        </button>

        {item.image ? (
          <img
            src={item.image}
            alt={L(item.title)}
            className="max-h-[50vh] w-full rounded-2xl border border-line object-contain"
          />
        ) : (
          <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-surface-800/50 text-ink-dim">
            <ImageOff className="h-8 w-8" aria-hidden="true" />
            <p className="px-6 text-center text-xs">{t('achievements.noPreview')}</p>
          </div>
        )}

        <div className="mt-6 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent">
              <Icon className="h-3 w-3" aria-hidden="true" />
              {L(achievementKindLabels[item.kind])}
            </span>
            <h3 className="mt-3 font-display text-xl font-semibold leading-snug">{L(item.title)}</h3>
            <p className="mt-1 text-sm text-accent">{L(item.issuer)}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{L(item.description)}</p>
            <p className="mt-2 text-xs text-ink-dim">{item.year}</p>
          </div>
        </div>

        {item.isDemo && (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-3 py-1.5 text-[11px] font-medium text-amber-300">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            {t('achievements.demo')}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
          {item.verifyUrl && (
            <a
              href={item.verifyUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-xs font-semibold text-secondary transition-colors hover:border-secondary/60"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Verify
            </a>
          )}
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:border-accent/60 hover:text-accent"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Document
            </a>
          )}
          {item.fileUrl && (
            <a
              href={item.fileUrl}
              download
              className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-surface-950"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {t('achievements.download')}
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function AchievementsPage() {
  const { t, L } = useLanguage();
  const heading = t('achievements.heading').split(' ');
  const accent = heading.length > 1 ? heading.pop() : null;
  const [kind, setKind] = useState<AchievementKind | 'all'>('all');
  const [selected, setSelected] = useState<Achievement | null>(null);

  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const [page, setPage] = useState(0);
  function selectKind(value: AchievementKind | 'all') {
    setKind(value);
    setPage(0);
  }
  const filtered = achievements.filter(item =>
    (kind === 'all' || item.kind === kind) &&
    [item.title, item.issuer, item.description].some(field =>
      Object.values(field).some(value => value.toLowerCase().includes(term))
    )
  );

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
            <p className="mt-3 text-ink-soft sm:text-lg">{t('achievements.subtitle')}</p>
          </Reveal>
        </header>
        <div className="public-container">
          <Reveal>
            <div className="achievement-categories grid gap-3 sm:gap-4">
              {categories.map(({ kind: key, Icon, label, count }) => (
                <button key={key} type="button" aria-pressed={kind === key}
                  onClick={() => selectKind(kind === key ? 'all' : key)}
                  className="achievement-category flex flex-col items-center justify-center gap-2 rounded-2xl px-3 py-5">
                  <Icon size={32} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
                  <span className="font-semibold">{t(label)}</span>
                  <span className="text-sm text-accent">{count} {t(count === 1 ? 'achievements.item' : 'achievements.items')}</span>
                </button>
              ))}
            </div>
            <div className="my-8 flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label={t('nav.achievements')} className="flex flex-wrap gap-2">
                {[{ kind: 'all' as const, label: 'achievements.all' }, ...categories].map(({ kind: key, label }) => (
                  <button key={key} type="button" className="achievement-filter rounded-full border border-accent/25 px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
                    aria-pressed={kind === key} onClick={() => selectKind(key)}>
                    {t(label)}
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
          {!filtered.length && <p role="status" className="py-16 text-center text-ink-soft">{t('achievements.empty')}</p>}

          <div id="achievement-gallery" tabIndex={-1} className="mt-8 grid scroll-mt-28 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, i) => {
              const Icon = kindIcon[item.kind];
              return (
                <Reveal key={item.id} delay={(i % 3) * 0.1} className="min-w-0">
                  <button type="button" className="credential-card group flex h-full w-full flex-col rounded-3xl p-2 text-start"
                    aria-haspopup="dialog" onClick={() => setSelected(item)}>
                    <span className="relative flex aspect-[2/1] w-full items-center justify-center overflow-hidden rounded-2xl bg-surface-800">
                      {item.image ? (
                        <img src={item.image} alt="" loading="lazy" className={item.kind === 'conference'
                          ? 'h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105'
                          : 'h-full w-full object-contain'} />
                      ) : <Icon size={36} className="text-accent" aria-hidden="true" />}
                      <span className="absolute start-2 top-2 inline-flex items-center gap-2 rounded-full bg-black/80 px-3 py-1 text-xs text-white">
                        <Icon size={14} className="text-cyan-300" aria-hidden="true" />{L(achievementKindLabels[item.kind])}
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
          </div>
          {pages > 1 && (
            <nav aria-label={t('achievements.pages')} className="achievement-pages mt-8 flex flex-wrap justify-center gap-2"
              onClick={event => {
                if ((event.target as Element).closest('button:enabled')) {
                  const gallery = document.getElementById('achievement-gallery');
                  gallery?.focus({ preventScroll: true });
                  gallery?.scrollIntoView();
                }
              }}>
              <button disabled={!page} onClick={() => setPage(page - 1)} aria-label={t('achievements.previous')}>
                <ChevronLeft size={18} className="rtl:rotate-180" />
              </button>
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} aria-current={i === page ? 'page' : undefined} onClick={() => setPage(i)}>{i + 1}</button>
              ))}
              <button disabled={page === pages - 1} onClick={() => setPage(page + 1)} aria-label={t('achievements.next')}>
                <ChevronRight size={18} className="rtl:rotate-180" />
              </button>
            </nav>
          )}
        </div>
      </main>

      <AnimatePresence>
        {selected && <CredentialModal item={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </>
  );
}
