import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Calendar, ChevronLeft, ChevronRight, Clock, Download, ExternalLink, FileText,
  ImageOff, Landmark, Maximize2, Minimize2, ShieldCheck, UserRound, X,
} from 'lucide-react';
import type { Localized } from '@/content/i18n';
import { achievementCategories, participantsHeading, type GalleryPhoto, type Achievement } from '@/content/achievements';
import { useLanguage } from '@/providers/LanguageContext';

function publicLink(value?: string, pdf = false) {
  if (!value || !/^(https:\/\/|\/(?!\/))/i.test(value)) return;
  try {
    const url = new URL(value, window.location.origin);
    const local = url.origin === window.location.origin;
    if (value.startsWith('/') && !local) return;
    if ((!local && url.protocol !== 'https:') || url.username || url.password || url.pathname === '/') return;
    if (pdf && !url.pathname.toLowerCase().endsWith('.pdf')) return;
    return url.href;
  } catch {
    return;
  }
}

function CredentialActions({ item }: { item: Achievement | GalleryPhoto }) {
  const { t } = useLanguage();
  const actions = [
    { url: publicLink(item.credentialUrl), label: 'view', Icon: ExternalLink },
    { url: publicLink(item.verifyUrl), label: 'verify', Icon: ShieldCheck },
    { url: publicLink(item.url), label: 'document', Icon: FileText },
    { url: item.allowDownload ? publicLink(item.fileUrl, true) : undefined, label: 'pdf', Icon: Download },
  ].filter(action => action.url);
  if (!actions.length) return null;
  return (
    <div className="mt-6 grid gap-3">
      {actions.map(({ label, url, Icon }) => (
        <a key={label} href={url} download={label === 'pdf'}
          target="_blank" rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-full border border-accent/40 px-4 py-3 text-sm font-semibold first:bg-accent first:text-surface-950 hover:border-accent">
          {t('achievements.' + label)}<Icon size={16} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export function CredentialModal({ item, onClose, previewLabel }: { item: Achievement | GalleryPhoto; onClose: () => void; previewLabel?: Localized }) {
  const { t, L } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [large, setLarge] = useState(false);
  const reduce = useReducedMotion();
  const images = [...new Set([item.image, ...(item.additionalImages ?? [])].filter((src): src is string => !!src?.trim()))];
  const category = achievementCategories.find(entry => entry.id === item.kind)!;
  const alt = 'alternatives' in item && item.alternatives?.[images[index]];
  const caption = 'captions' in item && item.captions?.[images[index]];
  const title = L(item.title);
  const participants = 'people' in item ? item.people?.flatMap((name, i) => {
    const role = item.roles?.[i];
    return name.trim() ? [{ name, role: role ? L(role) : '', index: i }] : [];
  }) : undefined;

  useLayoutEffect(() => {
    const element = dialog.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const trigger = document.activeElement;
    element.showModal();
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = overflow;
      element.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <motion.dialog ref={dialog} aria-label={title} className={large ? 'credential-dialog credential-expanded' : 'credential-dialog'}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : 8 }}
      transition={{ duration: reduce ? 0 : .2 }}
      onKeyDown={event=>{
        if(images.length<2||!['ArrowRight','ArrowLeft'].includes(event.key))return;
        event.preventDefault();
        const next=(event.key==='ArrowRight')!==(document.documentElement.dir==='rtl');
        setIndex(i=>(i+images.length+(next?1:-1))%images.length);
      }}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="relative p-4 sm:p-7">
        <button type="button" className="credential-close sticky top-2 z-10 -mb-9 ms-auto block rounded-full border border-line bg-surface-900 p-2 hover:text-accent"
          aria-label={t('achievements.close')} onClick={onClose}>
          <X size={19} aria-hidden="true" />
        </button>
        <div className={large ? '' : 'grid items-center gap-6 md:grid-cols-[1.4fr_1fr]'}>
          <div className="min-w-0">
            {images.length ? (
              <button type="button" className="credential-zoom relative block w-full rounded-2xl bg-surface-800 p-2"
                aria-label={t(large ? 'achievements.restore' : 'achievements.zoom')} aria-pressed={large}
                onClick={() => setLarge(!large)}>
                <motion.img key={images[index]} initial={reduce ? false : { opacity: .4 }} animate={{ opacity: 1 }} transition={{ duration: .2 }}
                  src={images[index]} alt={alt ? L(alt) : caption ? L(caption) : title} className={large
                  ? 'h-[80dvh] w-full object-contain'
                  : 'h-[32dvh] w-full rounded-xl object-contain md:h-[min(49dvh,28rem)]'} />
                <span className="absolute bottom-3 end-3 rounded-full bg-black/75 p-2 text-white">
                  {large ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                </span>
              </button>
            ) : (
              <div className="grid justify-items-center gap-4 rounded-2xl bg-surface-800 p-10 text-center text-ink-soft">
                <ImageOff aria-hidden="true" />{t('achievements.noPreview')}
              </div>
            )}
            {caption && <p className="mt-2 text-center text-sm text-ink-soft">{L(caption)}</p>}
            {images.length > 1 && !large && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <button className="p-2 text-accent" aria-label={t('achievements.previous')}
                  onClick={() => setIndex((index + images.length - 1) % images.length)}>
                  <ChevronLeft className="rtl:rotate-180" />
                </button>
                {images.map((src, i) => (
                  <button key={src} aria-label={t('achievements.image') + ' ' + (i + 1)}
                    aria-pressed={i === index} onClick={() => setIndex(i)}
                    className="credential-thumb overflow-hidden rounded-lg border border-line aria-pressed:border-accent">
                    <img src={src} alt="" className="h-12 w-16 object-contain" />
                  </button>
                ))}
                <button className="p-2 text-accent" aria-label={t('achievements.next')}
                  onClick={() => setIndex((index + 1) % images.length)}>
                  <ChevronRight className="rtl:rotate-180" />
                </button>
              </div>
            )}
          </div>
          {!large && (
            <div className="min-w-0 md:py-5">
              <span className="inline-block rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                {L(previewLabel ?? category?.singular ?? category?.label ?? item.title)}
              </span>
              <h2 className="mt-4 text-2xl font-bold leading-snug">{title}</h2>
              {item.issuer && <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-accent">
                <Landmark className="shrink-0" size={17} aria-hidden="true" />{L(item.issuer)}
              </p>}
              {'event' in item && item.event && <p className="mt-3">{L(item.event)}</p>}
              {!!participants?.length && (previewLabel ? (
                <p className="mt-3">{participants.map(({name, role}) => role ? name+' — '+role : name).join(' · ')}</p>
              ) : (
                <section className="mt-3" aria-label={L(participantsHeading)}>
                  <h3 className="text-sm font-semibold text-accent">{L(participantsHeading)}</h3>
                  <ul className="mt-2 space-y-2">
                    {participants.map(({name, role, index: position}) => (
                      <li key={position} className="flex items-start gap-2">
                        <UserRound size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                        <div className="min-w-0 text-sm leading-5 [overflow-wrap:anywhere]">
                          <p className="font-semibold"><bdi dir="auto">{name}</bdi></p>
                          {role.trim() && <p className="text-xs leading-5 text-ink-soft"><bdi dir="auto">{role}</bdi></p>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {'location' in item && item.location && <p className="mt-3">{L(item.location)}</p>}
              {(item.issueDate || item.year || item.duration) && <div className="mt-4 flex flex-wrap gap-4 text-sm">
                {(item.issueDate || item.year) && <span className="flex items-center gap-2"><Calendar size={16} aria-hidden="true" />{item.issueDate ? L(item.issueDate) : item.year}</span>}
                {item.duration && <span className="flex items-center gap-2"><Clock size={16} aria-hidden="true" />{L(item.duration)}</span>}
              </div>}
              {item.credentialId && <p className="mt-3 text-sm">{t('achievements.id')} <bdi>{item.credentialId}</bdi></p>}
              {L(item.description) && <p className="mt-4 leading-relaxed text-ink-soft">{L(item.description)}</p>}
              {previewLabel && item.isDemo && <p className="credential-sample mt-4">{t('achievements.photoDemo')}</p>}
              <CredentialActions item={item} />
            </div>
          )}
        </div>
      </div>
    </motion.dialog>
  );
}
