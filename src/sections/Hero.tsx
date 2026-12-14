import { HeroCircuits } from '@/components/HeroCircuits';
import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Sparkles, ArrowRight, FolderGit2, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/providers/LanguageContext';
import { profile } from '@/content/profile';
import { Portrait } from '@/components/Portrait';
import { Reveal } from '@/components/Reveal';

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { t, L, dir } = useLanguage();
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const fullText = useMemo(() => L(profile.tagline), [L]);

  // Simple typewriter reveal for the tagline (skipped for reduced motion).
  useEffect(() => {
    if (reduce) {
      setTyped(fullText.length);
      return;
    }
    setTyped(0);
    let i = 0;
    const id = setInterval(() => {
      i += 2;
      setTyped(i);
      if (i >= fullText.length) clearInterval(id);
    }, 24);
    return () => clearInterval(id);
  }, [fullText, reduce]);

  const fade = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <section
      className="cinematic-hero relative flex min-h-screen items-center overflow-hidden pt-24 pb-16"
    >
      <HeroCircuits />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <motion.div {...fade(0.1)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-900/70 px-4 py-1.5 text-xs font-medium text-ink-soft backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary" />
              </span>
              {t('hero.available')}
            </span>
          </motion.div>

          <motion.p
            {...fade(0.25)}
            className="mt-6 flex flex-wrap items-center gap-2 text-sm font-medium uppercase tracking-[0.25em] text-accent"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {t('hero.greeting')}
          </motion.p>

          <motion.h1
            {...fade(0.4)}
            dir="ltr"
            style={{ textAlign: dir === 'rtl' ? 'right' : 'left' }}
            className="mt-4 text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl"
          >
            {profile.name.split(' ').map((word, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, rotateX: 40 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.8, delay: 0.45 + i * 0.12, ease }}
              >
                {i === profile.name.split(' ').length - 1 ? (
                  <span className="text-gradient">{word}</span>
                ) : (
                  word
                )}
                {'\u00A0'}
              </motion.span>
            ))}
          </motion.h1>

          <motion.p {...fade(0.55)} className="mt-4 font-display text-xl text-gradient font-semibold sm:text-2xl">
            {L(profile.role)}
          </motion.p>

          <motion.p
            {...fade(0.7)}
            className="relative mt-5 max-w-xl text-base leading-[1.7] text-ink-soft sm:text-lg"
          >
            <span className="invisible" aria-hidden="true">{fullText}</span>
            <span className="sr-only">{fullText}</span>
            <span aria-hidden="true" className="absolute inset-0">
              <span className={typed < fullText.length ? 'border-e-2 border-accent' : undefined}>
                {fullText.slice(0, typed)}
              </span>
            </span>
          </motion.p>

          <motion.div {...fade(0.85)} className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#featured"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-surface-950 transition-transform hover:scale-[1.03] active:scale-95"
            >
              <FolderGit2 className="h-4 w-4" aria-hidden="true" />
              {t('hero.cta.projects')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-line px-7 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {t('hero.cta.contact')}
            </Link>
          </motion.div>

          <motion.div {...fade(1)} className="mt-6 flex flex-wrap items-center gap-2">
            <span className="w-full text-xs text-ink-soft">{t('home.preview')}</span>
            {profile.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={s.label}
                className="rounded-full border border-line bg-surface-900/60 px-4 py-2 text-xs font-medium text-ink-soft backdrop-blur transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent"
              >
                {s.label}
              </a>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.35, ease }}
          className="relative mx-auto w-full max-w-sm lg:max-w-none"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2.5rem] opacity-70 blur-2xl"
            style={{
              background:
                'conic-gradient(from 120deg, rgb(var(--c-accent) / 0.35), rgb(var(--c-violet) / 0.3), rgb(var(--c-secondary) / 0.3), rgb(var(--c-accent) / 0.35))',
            }}
          />
          <Portrait src={profile.portraitUrl} alt={profile.name} className="relative aspect-[4/5]" />
        </motion.div>
      </div>

      <a
        href="#about-preview"
        aria-label={t('hero.scroll')}
        className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 text-ink-dim transition-colors hover:text-accent sm:block"
      >
        <motion.span
          className="block p-2"
          animate={reduce ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-5 w-5" />
        </motion.span>
      </a>
    </section>
  );
}

export function PageHeader({ badge, title, subtitle }: { badge: string; title: string; subtitle?: string }) {
  return (
    <header className="relative overflow-hidden pb-12 pt-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[46rem] -translate-x-1/2 rounded-full blur-[130px]"
        style={{ background: 'radial-gradient(circle, rgb(var(--c-accent) / 0.28), transparent 70%)' }}
      />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-accent">{badge}</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl lg:text-6xl">{title}</h1>
          {subtitle && <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">{subtitle}</p>}
        </Reveal>
      </div>
    </header>
  );
}
