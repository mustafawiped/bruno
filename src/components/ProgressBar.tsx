import { useEffect, useRef } from 'react';
import { cx } from '../lib/cx';

/** Lesson progress (spec §8): turquoise, springy width, shine on increase, honey on a 3+ combo. */
export function ProgressBar({
  value,
  combo = false,
  className,
  label = 'Ders ilerlemesi',
}: {
  value: number;
  combo?: boolean;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (value > prev.current) {
      el.removeAttribute('data-shine');
      void el.offsetWidth;
      el.setAttribute('data-shine', '');
    }
    prev.current = value;
  }, [value]);

  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div
      ref={ref}
      className={cx('progress-bar', className)}
      data-combo={combo ? '' : undefined}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <i style={{ width: `${Math.max(pct, pct > 0 ? 6 : 0)}%` }} />
    </div>
  );
}
