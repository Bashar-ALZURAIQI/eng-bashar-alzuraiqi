import { profile } from '@/content/profile';

export function Brand() {
  return (
    <span lang="en" dir="ltr" className="flex shrink-0 flex-col whitespace-nowrap text-left font-display">
      <span className="text-[11px] font-bold leading-3 tracking-[0.16em] text-accent">
        {profile.brand}
      </span>
      <span className="text-lg font-bold leading-5 tracking-tight text-ink">{profile.name}</span>
      <span className="mt-0.5 font-mono text-[10px] font-semibold leading-3 tracking-wide text-ink-soft">
        COMPUTER ENGINEERING <span className="text-accent">//</span>
      </span>
    </span>
  );
}
