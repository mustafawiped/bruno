import { useState } from 'react';
import { tts } from '../services/speech/tts';
import { useTtsStatus } from '../services/speech/useTtsStatus';
import { cx } from '../lib/cx';
import { SpeakerIcon, TurtleIcon } from './icons';

/** Speaker button for English content; `slow` plays at reduced speed. Hidden without an English voice. */
export function ListenButton({
  text,
  slow = false,
  size = 'md',
  className,
  label,
}: {
  text: string;
  slow?: boolean;
  size?: 'md' | 'lg';
  className?: string;
  label?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const status = useTtsStatus();
  if (status === 'unavailable') return null;
  const big = size === 'lg';
  return (
    <button
      type="button"
      aria-label={label ?? (slow ? 'Yavaş dinle' : 'Dinle')}
      onClick={async () => {
        setPlaying(true);
        await tts.speak(text, { rate: slow ? 0.6 : 0.95 });
        setPlaying(false);
      }}
      className={cx(
        'btn3d shrink-0 !p-0',
        big ? '!h-[72px] !w-[72px] !rounded-[22px]' : '!h-11 !min-h-11 !w-11 !rounded-xl',
        playing && 'animate-pulse',
        className,
      )}
      data-variant={slow ? 'secondary' : 'primary'}
      data-size="sm"
    >
      {slow ? <TurtleIcon size={big ? 30 : 20} /> : <SpeakerIcon size={big ? 34 : 20} />}
    </button>
  );
}
