import { Fragment, type ReactNode } from 'react';
import type { ContextCardData } from '../content/types';
import { cx } from '../lib/cx';

const KIND_LABEL: Record<ContextCardData['kind'], string> = {
  code: 'Kod incelemesi',
  ticket: 'Destek talebi',
  chart: 'Hasta notu',
  chat: 'Mesaj',
  email: 'E-posta',
};

function KindIcon({ kind }: { kind: ContextCardData['kind'] }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  switch (kind) {
    case 'code':
      return (
        <svg {...common}>
          <path d="M8 7 L3 12 L8 17 M16 7 L21 12 L16 17" />
        </svg>
      );
    case 'ticket':
      return (
        <svg {...common}>
          <path d="M4 7 h16 v3 a2 2 0 0 0 0 4 v3 H4 v-3 a2 2 0 0 0 0 -4 z" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...common}>
          <path d="M3 12 h4 l2 -5 l4 10 l2 -5 h6" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...common}>
          <path d="M4 5 h16 v11 H10 l-5 4 v-4 H4 z" />
        </svg>
      );
    case 'email':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7 l9 6 l9 -6" />
        </svg>
      );
  }
}

/** Renders a work artifact; `___` becomes a blank that shows `fill` once chosen. */
export function ContextCard({
  data,
  fill,
  fillState,
  className,
}: {
  data: ContextCardData;
  fill?: string;
  fillState?: 'idle' | 'right' | 'wrong';
  className?: string;
}) {
  const renderLine = (line: string): ReactNode => {
    if (!line.includes('___')) return line;
    const [before, after] = line.split('___');
    return (
      <>
        {before}
        <span className="ctx-blank" data-filled={fill ? '' : undefined} data-state={fillState === 'wrong' ? 'wrong' : undefined}>
          {fill ?? ' '}
        </span>
        {after}
      </>
    );
  };

  const mono = data.kind === 'code';
  return (
    <figure className={cx('ctx', className)}>
      <figcaption className="ctx-head">
        <span className="flex min-w-0 items-center gap-2 text-ink">
          <span className="text-turkuaz-700">
            <KindIcon kind={data.kind} />
          </span>
          <span className="truncate">{data.title || KIND_LABEL[data.kind]}</span>
        </span>
        {data.meta && <span className="shrink-0 font-text text-xs font-semibold text-sis-700">{data.meta}</span>}
      </figcaption>
      <div lang="en" className={cx('space-y-1.5 px-4 py-3 text-[16px] leading-[1.5]', mono ? 'font-mono text-[15px]' : 'font-text')}>
        {data.kind === 'chat'
          ? data.lines.map((line, i) => (
              <p key={i} className="w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-sis-50 px-3 py-2">
                {renderLine(line)}
              </p>
            ))
          : data.lines.map((line, i) => (
              <Fragment key={i}>
                <p className={cx(mono && i === 0 && 'text-sis-700')}>{renderLine(line)}</p>
              </Fragment>
            ))}
      </div>
    </figure>
  );
}
