import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDown, Sparkles, ArrowRight, FolderGit2, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/providers/LanguageContext';
import { profile } from '@/content/profile';
import { Portrait } from '@/components/Portrait';
import { Reveal } from '@/components/Reveal';

const ease = [0.22, 1, 0.36, 1] as const;

/** Lightweight drifting particles on a single canvas, disabled for reduced motion. */
function ParticleField({ containerRef }: { containerRef: React.RefObject<HTMLElement> }) {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduce || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = containerRef.current?.getBoundingClientRect();
      w = rect?.width ?? window.innerWidth;
      h = rect?.height ?? window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const N = window.innerWidth < 640 ? 26 : 48;
    const dots = Array.from({ length: N }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      a: 0.15 + Math.random() * 0.35,
    }));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -4) d.x = w + 4;
        if (d.x > w + 4) d.x = -4;
        if (d.y < -4) d.y = h + 4;
        if (d.y > h + 4) d.y = -4;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 211, 238, ${d.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reduce, containerRef]);

  if (reduce) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-70"
    />
  );
}

function BackgroundFx() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });
  const l1x = useTransform(sx, [0, 1], [-36, 36]);
  const l1y = useTransform(sy, [0, 1], [-24, 24]);
  const l2x = useTransform(sx, [0, 1], [30, -30]);
  const l2y = useTransform(sy, [0, 1], [22, -22]);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth);
      my.set(e.clientY / window.innerHeight);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce, mx, my]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -top-40 start-[8%] h-[34rem] w-[34rem] rounded-full opacity-60 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgb(var(--c-accent) / 0.5), transparent 70%)',
          x: reduce ? undefined : l1x,
          y: reduce ? undefined : l1y,
        }}
        animate={reduce ? undefined : { scale: [1, 1.12, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-[18%] end-[-6%] h-[28rem] w-[28rem] rounded-full opacity-50 blur-[110px]"
        style={{
          background: 'radial-gradient(circle, rgb(var(--c-violet) / 0.45), transparent 70%)',
          x: reduce ? undefined : l2x,
          y: reduce ? undefined : l2y,
        }}
        animate={reduce ? undefined : { scale: [1.08, 1, 1.08] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-10%] start-[35%] h-[24rem] w-[24rem] rounded-full opacity-40 blur-[100px]"
        style={{ background: 'radial-gradient(circle, rgb(var(--c-secondary) / 0.4), transparent 70%)' }}
        animate={reduce ? undefined : { y: [0, -30, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(rgb(var(--c-line) / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--c-line) / 0.05) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />
    </div>
  );
}

export function Hero() {
  const { t, L, dir } = useLanguage();
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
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
      ref={sectionRef}
      className="noise relative flex min-h-screen items-center overflow-hidden pt-24 pb-16"
    >
      <BackgroundFx />
      <ParticleField containerRef={sectionRef} />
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
