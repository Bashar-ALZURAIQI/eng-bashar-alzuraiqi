import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';

interface PortraitProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Cinematic portrait composition: mouse-responsive tilt, ambient accent
 * lighting, engineering HUD details (corner brackets, crosshair ticks,
 * scanning gradient bar), and a soft depth ring. The photograph itself is
 * untouched — the "engineering" atmosphere is layered around it.
 */
export function Portrait({ src, alt, className = '' }: PortraitProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spx = useSpring(px, { stiffness: 120, damping: 18 });
  const spy = useSpring(py, { stiffness: 120, damping: 18 });
  const rx = useTransform(spy, [0, 1], [5, -5]);
  const ry = useTransform(spx, [0, 1], [-7, 7]);
  const imgShiftX = useTransform(spx, [0, 1], [-8, 8]);
  const imgShiftY = useTransform(spy, [0, 1], [-6, 6]);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      px.set((e.clientX - rect.left) / rect.width);
      py.set((e.clientY - rect.top) / rect.height);
      setGlow({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
        active: true,
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce, px, py]);

  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    setGlow((g) => ({ ...g, active: false }));
  };

  return (
    <div ref={ref} className={`relative ${className}`} onPointerLeave={onLeave}>
      {/* ambient halo */}
      <div
        aria-hidden="true"
        className="absolute -inset-8 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, rgb(var(--c-accent) / 0.3), rgb(var(--c-violet) / 0.15) 55%, transparent 75%)',
        }}
      />

      <motion.div
        style={
          reduce
            ? undefined
            : { rotateX: rx, rotateY: ry, transformPerspective: 1100, transformStyle: 'preserve-3d' }
        }
        className="relative h-full w-full"
      >
        {/* main frame */}
        <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-line">
          <motion.img
            src={src}
            alt={alt}
            loading="eager"
            className="h-full w-full object-cover"
            style={reduce ? undefined : { x: imgShiftX, y: imgShiftY, scale: 1.06 }}
          />
          {/* cinematic grade: teal shadows + vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(200deg, rgb(var(--c-accent) / 0.10), transparent 45%), linear-gradient(to top, rgb(var(--c-bg) / 0.85), transparent 45%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: 'inset 0 0 6rem rgba(0,0,0,0.45)' }}
          />

          {/* cursor-responsive lighting */}
          {glow.active && !reduce && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-soft-light"
              style={{
                background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.35), transparent 55%)`,
              }}
            />
          )}

          {/* scanning bar */}
          {reduce ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/3 h-px"
              style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--c-accent) / 0.5), transparent)' }}
            />
          ) : (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgb(var(--c-accent) / 0.55), transparent)',
              }}
              animate={{ top: ['12%', '86%', '12%'] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}

          {/* HUD corner brackets */}
          {(['start-4 top-4 border-s-2 border-t-2', 'end-4 top-4 border-e-2 border-t-2', 'start-4 bottom-4 border-s-2 border-b-2', 'end-4 bottom-4 border-e-2 border-b-2'] as const).map(
            (pos) => (
              <span
                key={pos}
                aria-hidden="true"
                className={`pointer-events-none absolute h-5 w-5 rounded-[3px] border-accent/70 ${pos}`}
              />
            )
          )}

          {/* side ruler ticks */}
          <span aria-hidden="true" className="pointer-events-none absolute end-2 top-1/2 hidden -translate-y-1/2 flex-col gap-3 sm:flex">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={`h-px w-2 ${i === 2 ? 'bg-accent/80' : 'bg-ink/20'}`} />
            ))}
          </span>
        </div>

        {/* depth echo frame behind */}
        <div
          aria-hidden="true"
          className="absolute -inset-3 -z-10 rounded-[2.4rem] border border-line opacity-60"
          style={{
            maskImage: 'linear-gradient(135deg, black, transparent 60%)',
            WebkitMaskImage: 'linear-gradient(135deg, black, transparent 60%)',
          }}
        />
      </motion.div>
    </div>
  );
}
