import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { brandName, profile } from '@/content/profile';

export function Brand({ interactive = false }: { interactive?: boolean }) {
  const line = useId();
  const reduce = useReducedMotion();

  return (
    <span
      lang="en"
      dir="ltr"
      className="flex w-[min(65vw,256px)] xl:group-[.nav-brand]:w-[270px] xl:group-[.nav-brand.is-compact]:w-[232px] motion-safe:transition-[width] xl:[footer_&]:w-[min(23.7vw,398px)] shrink-0 items-center text-[#00e9f5] [.theme-light_&]:text-[#006982]"
    >
      <motion.img
        src="/brand.svg"
        alt=""
        width="247"
        height="208"
        className="w-[26.1%] drop-shadow-[0_0_5px_#00beff33]"
        whileHover={interactive && !reduce ? { rotate: -4, scale: 1.06 } : undefined}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      />
      <svg
        viewBox="459 61 700 208"
        className="w-[73.9%] font-sans"
        role="img"
        aria-label={`${profile.brand} ${brandName} COMPUTER ENGINEERING //`}
        fill="currentColor"
      >
        <path d="M502 79V237" stroke="currentColor" strokeWidth="2.5" />
        <text x="550" y="112" fontSize="46" fontWeight="700" textLength="130" lengthAdjust="spacing">
          {profile.brand}
        </text>
        <defs>
          <linearGradient id={line}>
            <stop stopColor="currentColor" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="692" y="94" width="293" height="5" fill={`url(#${line})`} />
        <text x="548" y="186" fontSize="78" fontWeight="700" textLength="610" lengthAdjust="spacingAndGlyphs" className="fill-ink">
          {brandName}
        </text>
        <text x="552" y="234" fontSize="27" textLength="540" lengthAdjust="spacing" className="fill-ink">
          COMPUTER ENGINEERING
        </text>
        <text x="1110" y="235" fontSize="31" fontWeight="700" fontStyle="italic">//</text>
      </svg>
    </span>
  );
}
