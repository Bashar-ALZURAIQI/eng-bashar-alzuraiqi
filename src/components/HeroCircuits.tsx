import { useRef } from 'react';
import { useInView } from 'framer-motion';

// Paths stay on the perimeter of the reference's 1672 x 941 composition.
const traces = [
  'M-5 181L6 168Q14 159 14 143V90Q14 69 27 55L72 6',
  'M-5 229L54 170Q65 159 82 159H142Q153 159 161 149L171 139',
  'M-8 265L67 190Q79 178 96 178H269Q286 178 307 153',
  'M-6 297L81 210Q93 198 112 198H232',
  'M-5 320L90 225',
  'M-5 833H75Q92 833 104 845L143 884Q155 896 176 896H275Q293 896 306 910L345 949',
  'M-5 854H80L129 904Q140 915 158 915H233Q248 915 262 926L287 950',
  'M1040 921H1210L1263 865Q1274 854 1294 854H1400L1470 779Q1482 765 1500 765H1556L1676 623',
  'M1220 949L1283 884Q1295 873 1311 873H1412Q1429 873 1440 860L1472 829Q1483 817 1498 817H1558',
  'M1260 950L1300 906Q1313 891 1331 891H1432Q1448 891 1461 878L1490 848Q1504 835 1520 835H1554Q1596 835 1601 794Q1603 766 1615 752L1680 675',
  'M1585 758L1675 665',
];

export function HeroCircuits() {
  const ref = useRef<SVGSVGElement>(null);
  const visible = useInView(ref);
  return (
    <svg ref={ref} aria-hidden="true" viewBox="0 0 1672 941" preserveAspectRatio="none"
      className="hero-circuits pointer-events-none absolute inset-0 h-full w-full rtl:-scale-x-100"
      fill="none" stroke="currentColor" strokeLinecap="round">
      {traces.map((d, i) => (
        <g key={d}>
          <path d={d} opacity={i % 2 ? 0.45 : 0.18} />
          {[1, 2, 3, 5, 6, 7, 9].includes(i) && (
            <path d={d} pathLength="100" className="circuit-pulse"
              stroke={[2, 5, 9].includes(i) ? '#ffbf66' : 'currentColor'}
              strokeDasharray="0.1 99.9" strokeWidth="7" strokeDashoffset={0}
              style={{ animationDuration: 9 + i + 's', animationDelay: -((i * 7) % (9 + i)) + 's',
                animationPlayState: visible ? 'running' : 'paused' }} />
          )}
        </g>
      ))}
    </svg>
  );
}
