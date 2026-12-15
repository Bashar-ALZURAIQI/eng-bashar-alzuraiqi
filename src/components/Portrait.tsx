import { useEffect, useId, useRef } from 'react';
import { motion, useInView, useReducedMotion, useSpring } from 'framer-motion';

const frame = 'M20 520 78 204Q80 190 91 180L182 96Q202 77 228 76L567 57Q582 56 592 66L608 82Q618 92 617 108L600 346Q599 364 586 377L404 557Q390 570 372 570H65Q49 570 39 560L27 547Q17 536 20 520Z';

interface PortraitProps {
  src: string;
  alt: string;
  className?: string;
}

export function Portrait({ src, alt, className }: PortraitProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const visible = useInView(ref);
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 75, damping: 20 });
  const y = useSpring(0, { stiffness: 75, damping: 20 });

  useEffect(() => {
    if (reduce || !visible) return;
    const fine = matchMedia('(pointer: fine) and (min-width: 768px)');
    function move(event: PointerEvent) {
      if (!fine.matches) return;
      x.set((event.clientX / innerWidth - 0.5) * 12);
      y.set((event.clientY / innerHeight - 0.5) * 8);
    }
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      x.jump(0);
      y.jump(0);
    };
  }, [visible, reduce, x, y]);

  return (
    <div ref={ref} className={className}>
      <svg viewBox="0 0 640 606" role="img" aria-label={alt} className="block w-full overflow-visible">
        <defs>
          <radialGradient id={id + 'halo'}>
            <stop stopColor="#00efff" stopOpacity=".9" />
            <stop offset=".55" stopColor="#00ddeb" stopOpacity=".25" />
            <stop offset="1" stopColor="#00bbdd" stopOpacity="0" />
          </radialGradient>
          <clipPath id={id + 'frame'}>
            <path d={frame} />
            <path d="M160 0H410V140H160Z" />
          </clipPath>
        </defs>
        <ellipse cx="300" cy="400" rx="390" ry="345" fill={`url(#${id}halo)`} />
        <path d={frame} fill="none" stroke="#00dbe6" opacity=".4" transform="translate(-11 -11) scale(1.04)" />
        <path d={frame} fill="#00d3ef" fillOpacity=".045" stroke="#06e5f4" strokeWidth="1.6" />
        <path d={frame} fill="none" pathLength="1000" stroke="#acffff" strokeWidth="4.5"
          strokeLinecap="round" strokeDasharray="20 230" strokeDashoffset="6"
          className="frame-light" style={{ animationPlayState: visible ? 'running' : 'paused' }} />
        <g clipPath={`url(#${id}frame)`}>
          <motion.g style={{ x, y }}>
            <image href={src} x="42" y="36" width="504" height="547.2" />
          </motion.g>
        </g>
      </svg>
    </div>
  );
}
