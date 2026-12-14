import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import type { Project } from '@/content/projects';
import { useLanguage } from '@/providers/LanguageContext';

export function ProjectCard({ project, index = 0, variant = 'default' }: {
  project: Project;
  index?: number;
  variant?: 'default' | 'compact' | 'spotlight';
}) {
  const spotlight = variant === 'spotlight';
  const home = variant !== 'default';
  const { L, t } = useLanguage();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const [hover, setHover] = useState(false);

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [4, -4]), { stiffness: 160, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-5, 5]), { stiffness: 160, damping: 20 });

  const onMove = (e: React.PointerEvent) => {
    if (reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
    setHover(false);
  };

  return (
    <motion.div
      className={home ? 'h-full' : undefined}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.65, delay: Math.min(index * 0.08, 0.3), ease: [0.22, 1, 0.36, 1] }}
      style={reduce ? undefined : { perspective: 1000 }}
    >
      <motion.div className={home ? 'h-full' : undefined} style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}>
        <Link
          ref={ref}
          to={`/projects/${project.id}`}
          onPointerMove={onMove}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={onLeave}
          className={`card-glow group relative ${home ? 'h-full' : ''} overflow-hidden rounded-3xl border border-line bg-surface-900 ${
            spotlight ? 'grid md:grid-cols-[46%_1fr]' : 'block'
          }`}
          aria-label={project.isDemo ? L(project.title) + ' — ' + t('projects.demo') : L(project.title)}
        >
          <div className={`relative ${home ? 'aspect-video' : 'aspect-[16/10]'} overflow-hidden ${spotlight ? 'md:aspect-auto md:min-h-72' : ''}`}>
            <img
              src={project.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-surface-900/30 to-transparent" />
            {project.isDemo && (
              <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/90 px-3 py-1 text-[11px] font-medium text-amber-200 backdrop-blur">
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                {t('projects.demo')}
              </span>
            )}
          </div>

          <div className={home ? 'relative self-center p-5 sm:p-6' : 'relative p-6'} style={reduce ? undefined : { transform: home ? 'translateZ(12px)' : 'translateZ(24px)' }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-accent">{project.year}</p>
                <h3 className={`mt-1.5 font-semibold leading-snug ${spotlight ? 'text-2xl lg:text-3xl' : 'text-xl'}`}>{L(project.title)}</h3>
              </div>
              <span
                className={`rounded-full border border-line p-2 text-ink-dim transition-all duration-300 ${
                  hover ? 'border-accent/60 text-accent' : ''
                }`}
              >
                <ArrowUpRight className={`h-4 w-4 transition-transform duration-300 ${hover ? 'rotate-45' : ''}`} />
              </span>
            </div>
            <p className={`mt-3 text-sm leading-relaxed text-ink-soft ${home ? '' : 'line-clamp-2'}`}>{L(project.summary)}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.technologies.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  dir="ltr"
                  className="rounded-full bg-surface-800 px-2.5 py-1 text-[11px] font-medium text-ink-soft"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}
