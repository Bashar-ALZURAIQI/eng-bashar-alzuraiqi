import { useEffect, useId, useRef } from 'react';
import { motion, useInView, useReducedMotion, useSpring } from 'framer-motion';

const frame = 'M20 565 78 204Q80 190 91 180L182 96Q202 77 228 76L567 57Q582 56 592 66L608 82Q618 92 617 108L600 406Q599 424 586 438L414 602Q400 615 382 615H65Q49 615 39 605L27 592Q17 581 20 565Z';

// The silhouette uses the source photograph's original 900 x 1600 coordinates.
const silhouette = `M171 763Q172 722 184 698L201 663Q204 655 217 653L281 630
  L321 616Q343 605 355 578L353 545 346 501Q319 504 316 470Q313 431 333 444
  L330 389Q334 354 356 333L382 315 400 306 421 309 440 308 462 315
  Q501 340 504 386L501 445Q517 441 515 478Q512 505 489 502
  L479 548 478 576Q497 602 518 611L553 621 647 657Q653 658 657 680
  L700 810 728 900H160Z`;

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
      <svg viewBox="0 0 640 640" role="img" aria-label={alt} className="block w-full overflow-visible">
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
          <clipPath id={id + 'person'}><path d={silhouette} /></clipPath>
        </defs>
        <ellipse cx="300" cy="400" rx="390" ry="345" fill={`url(#${id}halo)`} />
        <path d={frame} fill="none" stroke="#00dbe6" opacity=".4" transform="translate(-11 -11) scale(1.04)" />
        <path d={frame} fill="#00d3ef" fillOpacity=".045" stroke="#06e5f4" strokeWidth="1.6" />
        <path d={frame} fill="none" pathLength="1000" stroke="#acffff" strokeWidth="4.5"
          strokeLinecap="round" strokeDasharray="20 230" strokeDashoffset="6"
          className="frame-light" style={{ animationPlayState: visible ? 'running' : 'paused' }} />
        <g clipPath={`url(#${id}frame)`}>
          <motion.g style={{ x, y }}>
            <g transform="translate(-198 -342) scale(1.17)" clipPath={`url(#${id}person)`}>
              <image href={src} width="900" height="1600" />
            </g>
          </motion.g>
        </g>
      </svg>
    </div>
  );
}
