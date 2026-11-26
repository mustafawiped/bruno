import { AnimatePresence, motion } from 'motion/react';
import { springs } from '../design/motion';

/** A number that rolls up when it changes (streak counter, XP). */
export function Odometer({ value, className }: { value: number; className?: string }) {
  return (
    <span className={className} style={{ display: 'inline-grid', overflow: 'hidden', verticalAlign: 'bottom' }}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          style={{ gridArea: '1 / 1' }}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={springs.bouncy}
        >
          {value.toLocaleString('tr-TR')}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
