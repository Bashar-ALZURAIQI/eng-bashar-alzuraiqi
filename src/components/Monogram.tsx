import { motion, useReducedMotion } from 'framer-motion';

interface MonogramProps {
  className?: string;
  /** Enables the hover interaction (draw + glow). */
  interactive?: boolean;
}

/**
 * BZ engineering monogram: a hexagonal plate (PCB/schematic motif) holding
 * a geometric B and Z built from shared strokes. Uses currentColor so it
 * adapts to every theme; accent strokes pick up the CSS accent variable.
 */
export function Monogram({ className = 'h-8 w-8', interactive = false }: MonogramProps) {
  const reduce = useReducedMotion();

  return (
    <motion.span
      className={`inline-block ${className}`}
      whileHover={interactive && !reduce ? { rotate: -4, scale: 1.06 } : undefined}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
    >
      <svg viewBox="0 0 48 48" fill="none" role="img" aria-label="BZ monogram" className="h-full w-full">
        <defs>
          <linearGradient id="bz-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgb(var(--c-accent))" />
            <stop offset="1" stopColor="rgb(var(--c-secondary))" />
          </linearGradient>
        </defs>

        {/* hex plate */}
        <motion.path
          d="M24 3 41.5 13.25v21.5L24 45 6.5 34.75v-21.5Z"
          stroke="url(#bz-grad)"
          strokeWidth="2"
          fill="rgb(var(--c-surface))"
          initial={interactive && !reduce ? { pathLength: 0 } : false}
          animate={interactive && !reduce ? { pathLength: 1 } : undefined}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />

        {/* B stem + bowls (geometric) */}
        <path
          d="M16 14v20M16 14h6.5a4.5 4.5 0 0 1 0 9H16m0 0h7.5a4.75 4.75 0 0 1 0 9.5H16"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />

        {/* Z — engineering diagonal with terminal ticks */}
        <path
          d="M27.5 15.5h9L27.5 32h9"
          stroke="url(#bz-grad)"
          strokeWidth="2.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />

        {/* circuit node accents */}
        <circle cx="24" cy="7.5" r="1.3" fill="rgb(var(--c-accent))" />
        <circle cx="24" cy="40.5" r="1.3" fill="rgb(var(--c-secondary))" />
      </svg>
    </motion.span>
  );
}
