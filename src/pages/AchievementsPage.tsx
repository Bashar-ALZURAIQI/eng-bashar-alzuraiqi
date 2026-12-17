import { useState } from 'react';
import {
  ChevronLeft, ChevronRight, Landmark,
  ArrowRight, Images, Award, GraduationCap, Trophy, BookOpen, Users, Flag, Search,
  FlaskConical,
  Maximize2,
  type LucideIcon,
} from 'lucide-react';
import { CredentialModal } from '@/components/CredentialModal';
import { AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/providers/LanguageContext';
import {
  achievements, galleryPhotos, type GalleryPhoto,
  type Achievement,
  achievementCategories,
  type AchievementCategory,
} from '@/content/achievements';
import { achievementCopy as copy } from '@/content/publicPages';
import { CircuitHeader } from '@/components/CircuitHeader';
import { PageReveal as Reveal } from '@/components/PageReveal';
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

export function AchievementsPage() {
  const { t, L } = useLanguage();
  // null selects photographs across several categories.
  const [kind, setKind] = useState<string | null>('all');
  const [selected, setSelected] = useState<Achievement | GalleryPhoto | null>(() => {
    const params = new URLSearchParams(location.search);
    return galleryPhotos.find(a => a.id === params.get('album')) ?? achievements.find(a => a.id === params.get('achievement')) ?? null;
  });

  const [query, setQuery] = useState('');
  const populated = new Set([...achievements, ...galleryPhotos].map(item => item.kind));
  const categories = achievementCategories.filter(category => populated.has(category.id))
    .sort((a, b) => a.order - b.order);
  const term = searchText(query.trim());
  const [page, setPage] = useState(0);
  function selectKind(value: string | null) {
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
    (kind === null || kind === 'all' || item.kind === kind) &&
    [item.title, item.issuer, item.description, ...('event' in item ? [item.event] : []),
      ...('location' in item ? [item.location] : []), ...('people' in item ? [item.people] : [])].some(field =>
      Object.values(field ?? {}).some(value => searchText(value).includes(term))
    );
  const filtered = kind === null ? [] : achievements.filter(matches);
  const photos = galleryPhotos.filter(matches);
  const photoHeading = L(copy.photos).split(' ');
  const photoAccent = photoHeading.pop();

  const pages = Math.ceil(filtered.length / pageSize);
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <>
      <main className="achievements-page circuit-page pb-24">
        <CircuitHeader badge={t('nav.achievements')} title={L(copy.heading)} intro={L(copy.intro)} />
        <div className="public-container">
          <Reveal>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label={t('nav.achievements')} className="flex flex-wrap gap-1 rounded-3xl border border-accent/20">
                {[{ id: 'all', label: null, icon: undefined }, ...categories].map(({ id: key, label, icon }) => (
                  <button key={key} type="button" className="achievement-filter rounded-full border border-transparent px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
                    aria-pressed={kind === key} onClick={() => selectKind(key)}>
                    {icon === 'images' && <Images className="me-2 inline" size={16} aria-hidden="true" />}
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
                        <img src={item.image} alt="" loading="lazy" className="h-full w-full object-contain" />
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
                    {L(copy.photoIntro).trim() && <p className="mt-1 text-sm text-ink-soft">{L(copy.photoIntro)}</p>}
                  </div>
                </div>
                {kind === 'all' && (
                  <button className="photo-all flex items-center gap-2 rounded-full border border-accent/50 px-5 py-2 text-sm hover:bg-accent/10"
                    onClick={() => {
                      const ids = new Set(galleryPhotos.map(photo => photo.kind));
                      selectKind(ids.size === 1 && !achievements.some(a => ids.has(a.kind))
                        ? galleryPhotos[0].kind : null);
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
                      <img className="aspect-video w-full object-cover motion-safe:transition-[filter] motion-safe:duration-500 group-hover:brightness-110" src={item.image} alt="" loading="lazy" />
                      <span className="flex w-full flex-1 flex-col gap-2 p-4">
                        <span className="font-bold text-accent">{L(item.title)}</span>
                        {L(item.description) && <span className="text-sm text-ink-soft">{L(item.description)}</span>}
                        {(item.issueDate || item.year || item.location) && (
                          <span className="flex flex-wrap justify-between gap-2 text-xs text-ink-soft">
                            {(item.issueDate || item.year) && <span>{item.issueDate ? L(item.issueDate) : item.year}</span>}
                            {item.location && <span>{L(item.location)}</span>}
                          </span>
                        )}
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
        {selected && <CredentialModal item={selected} onClose={() => {setSelected(null); const url=new URL(location.href);url.searchParams.delete("achievement");url.searchParams.delete("album");history.replaceState(history.state,"",url);}} />}
      </AnimatePresence>
    </>
  );
}
