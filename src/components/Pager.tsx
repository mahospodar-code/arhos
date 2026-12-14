import { useRef, type TouchEvent } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { labels } from '../data/translations';
import { Arrow } from './ui';

export const number = (n: number) => String(n).padStart(2, '0');

export function useSwipe(step: (dir: number) => void) {
  const start = useRef<React.Touch | null>(null);
  return {
    onTouchStart(e: TouchEvent) {
      start.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchEnd(e: TouchEvent) {
      if (!start.current || e.touches.length) return;
      const dx = start.current.clientX - e.changedTouches[0].clientX;
      const dy = start.current.clientY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) step(Math.sign(dx));
      start.current = null;
    },
  };
}

export function Pager({
  kind = 'image',
  index,
  total,
  step,
}: {
  kind?: 'project' | 'image';
  index: number;
  total: number;
  step: (dir: number) => void;
}) {
  const { t } = useLanguage();
  if (total < 2) return null;
  const previous = kind === 'project' ? labels.previousProject : labels.previous;
  const next = kind === 'project' ? labels.nextProject : labels.next;
  return (
    <div className="flex items-center justify-between gap-5">
      <span
        className="flex items-center gap-3 text-[13px] font-semibold tabular-nums"
        aria-live="polite"
        aria-atomic="true"
      >
        {number(index + 1)}
        <span className="h-px w-16 bg-current/40" aria-hidden>
          <span
            className="block h-full origin-left bg-current transition-transform duration-500 motion-reduce:transition-none"
            style={{ transform: `scaleX(${(index + 1) / total})` }}
          />
        </span>
        <span className="opacity-80">{number(total)}</span>
      </span>
      <div className="flex gap-2.5">
        {[-1, 1].map((dir) => (
          <button
            type="button"
            className="round-control"
            key={dir}
            aria-label={t(dir < 0 ? previous : next)}
            onClick={() => step(dir)}
          >
            <Arrow className={dir < 0 ? 'rotate-180' : ''} />
          </button>
        ))}
      </div>
    </div>
  );
}
