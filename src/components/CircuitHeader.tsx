import { PageReveal as Reveal } from './PageReveal';
import './CircuitHeader.css';

export function CircuitHeader({ badge, title, intro }: { badge: string; title: string; intro: string }) {
  const heading = title.split(' ');
  const accent = heading.length > 1 ? heading.pop() : null;
  return (
    <header className="relative pb-9 pt-32 sm:pt-36">
      <svg viewBox="0 0 300 150" fill="none" stroke="currentColor" aria-hidden="true"
        className="page-traces pointer-events-none absolute end-0 top-20 w-[38%] max-w-xl text-accent/70 rtl:-scale-x-100">
        {['M300 24H203Q194 24 188 30L164 54Q158 60 149 60H102Q94 60 88 66L51 103', 'M300 54H244Q236 54 230 60L207 83Q201 89 193 89H159Q151 89 145 95L113 127'].map(path => (
          <g key={path}>
            <path d={path} />
            <path className="page-pulse" d={path} stroke="currentColor" pathLength="100"
              strokeDasharray=".1 99.9" strokeLinecap="round" strokeWidth="5" />
          </g>
        ))}
      </svg>
      <Reveal className="public-container relative text-center sm:text-start">
        <p className="text-sm font-semibold uppercase tracking-[.2em] text-accent rtl:tracking-normal">{badge}</p>
        <h1 className="mt-2 text-[clamp(2rem,6vw,5rem)] font-bold leading-tight tracking-tight rtl:tracking-normal">
          {heading.join(' ')}<span className="text-accent">{accent && ' ' + accent}.</span>
        </h1>
        {intro.trim() && <p className="mt-3 max-w-[48rem] text-pretty text-ink-soft sm:text-lg">{intro}</p>}
      </Reveal>
    </header>
  );
}
