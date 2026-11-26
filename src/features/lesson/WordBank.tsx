import { useEffect, useId } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { springs } from '../../design/motion';
import { playSfx } from '../../design/sfx';
import { cx } from '../../lib/cx';
import { exerciseKeyAllowed, isDialogOpen, isTypingTarget } from './keys';

/**
 * Word chips that fly between the bank and the answer line (spec §11 "Çip tıklama").
 * A chip's slot stays in the bank as a grey placeholder so other chips never jump.
 */
export function WordBank({
  tokens,
  placed,
  onChange,
  locked,
  state,
}: {
  tokens: string[];
  placed: number[];
  onChange: (next: number[]) => void;
  locked: boolean;
  state?: 'right' | 'wrong';
}) {
  const group = useId();

  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Backspace' || placed.length === 0) return;
      const modifier = e.metaKey || e.ctrlKey || e.altKey;
      if (!exerciseKeyAllowed({ dialogOpen: isDialogOpen(), typing: isTypingTarget(e.target), modifier })) return;
      e.preventDefault();
      onChange(placed.slice(0, -1));
      playSfx('tap');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [placed, locked, onChange]);

  const place = (i: number) => {
    if (locked) return;
    playSfx('pop');
    onChange([...placed, i]);
  };
  const remove = (i: number) => {
    if (locked) return;
    playSfx('tap');
    onChange(placed.filter((x) => x !== i));
  };

  return (
    <LayoutGroup id={group}>
      <div
        lang="en"
        aria-label="Cevabın"
        className={cx(
          'flex min-h-[124px] flex-wrap content-start gap-2 border-y-2 py-2 transition-colors',
          state === 'wrong' ? 'border-mercan-100' : state === 'right' ? 'border-turkuaz-100' : 'border-sis-100',
        )}
        style={{
          background: 'linear-gradient(var(--color-sis-100), var(--color-sis-100)) 0 62px / 100% 2px no-repeat',
        }}
      >
        {placed.map((i) => (
          <motion.button
            key={i}
            type="button"
            layoutId={`${group}-${i}`}
            transition={springs.layout}
            className="chip3d"
            data-motion=""
            data-enter="check"
            whileTap={{ y: 2 }}
            onClick={() => remove(i)}
            aria-label={`${tokens[i]}, cevaptan çıkar`}
          >
            {tokens[i]}
          </motion.button>
        ))}
      </div>
      <div lang="en" aria-label="Kelimeler" className="mt-6 flex flex-wrap justify-center gap-2">
        {tokens.map((t, i) =>
          placed.includes(i) ? (
            <span key={i} className="chip-slot" aria-hidden="true">
              <span className="chip3d invisible">{t}</span>
            </span>
          ) : (
            <motion.button
              key={i}
              type="button"
              layoutId={`${group}-${i}`}
              transition={springs.layout}
              className="chip3d"
              data-motion=""
              data-enter="check"
              whileTap={{ y: 2 }}
              onClick={() => place(i)}
            >
              {t}
            </motion.button>
          ),
        )}
      </div>
    </LayoutGroup>
  );
}
