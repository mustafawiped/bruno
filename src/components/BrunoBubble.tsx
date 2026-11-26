import type { ReactNode } from 'react';
import type { OutfitId } from '../content/types';
import { BrunoMascot } from '../mascot/BrunoMascot';
import type { BrunoMood } from '../mascot/moods';
import { cx } from '../lib/cx';

/** Bruno with a speech bubble on his right, as in the lesson prompt. */
export function BrunoBubble({
  mood = 'idle',
  nonce,
  outfit = 'none',
  children,
  brunoWidth = 104,
  className,
}: {
  mood?: BrunoMood;
  nonce?: number;
  outfit?: OutfitId;
  children: ReactNode;
  brunoWidth?: number;
  className?: string;
}) {
  return (
    <div className={cx('flex items-end gap-2', className)}>
      <div className="shrink-0" style={{ width: brunoWidth }}>
        <BrunoMascot mood={mood} nonce={nonce} outfit={outfit} />
      </div>
      <div className="bubble mb-[18%] min-w-0 flex-1 sm:flex-none" data-tail="left">
        {children}
      </div>
    </div>
  );
}
