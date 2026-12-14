import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Rocket, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/providers/LanguageContext';
import { profile } from '@/content/profile';
import { Portrait } from '@/components/Portrait';
import { HeroCircuits } from '@/components/HeroCircuits';
import { Reveal } from '@/components/Reveal';

export function Hero() {
  const { t, L } = useLanguage();
  const reduce = useReducedMotion();
  const [first, ...surname] = profile.name.split(' ');
  const enter = (delay: number) => ({
    initial: reduce ? false as const : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section className="cinematic-hero relative grid min-h-[100svh] items-center overflow-clip">
      <HeroCircuits />
      <div className="hero-composition relative mx-auto grid w-full items-center">
        <div className="hero-copy">
          <motion.p {...enter(0)} className="flex items-center gap-[.8em] font-medium uppercase tracking-[.2em] rtl:tracking-normal">
            <span aria-hidden="true" className="h-[.22em] w-[2.7em] rounded-full bg-[var(--hero-cyan)]" />
            {t('hero.greeting')}
          </motion.p>
          <motion.h1 {...enter(0.08)} className="font-bold rtl:text-right">
            <bdi className="block">{first}</bdi>
            <bdi className="block text-[var(--hero-cyan)]">{surname.join(' ')}</bdi>
          </motion.h1>
          <motion.p {...enter(0.16)} className="hero-role">{L(profile.role)}</motion.p>
          <motion.ul {...enter(0.22)} className="hero-areas flex flex-wrap items-center">
            {t('hero.areas').split('|').map((area) => <li key={area}>{area}</li>)}
          </motion.ul>
          <motion.div {...enter(0.3)} className="hero-actions flex flex-wrap">
            <a href="#featured" className="hero-primary">
              <Rocket aria-hidden="true" />{t('hero.cta.projects')}
              <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
            </a>
            <Link to="/contact"><Mail aria-hidden="true" />{t('hero.contact')}</Link>
          </motion.div>
        </div>
        <motion.div {...enter(0.12)} className="hero-photo">
          <Portrait src={profile.portraitUrl} alt={profile.name} />
        </motion.div>
      </div>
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
