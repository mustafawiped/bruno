import type { Transition } from 'motion/react';

/** Spring presets from spec §7.4. */
export const springs = {
  snappy: { type: 'spring', stiffness: 600, damping: 32 },
  bouncy: { type: 'spring', stiffness: 380, damping: 14 },
  soft: { type: 'spring', stiffness: 160, damping: 22 },
  layout: { type: 'spring', stiffness: 500, damping: 40 },
} satisfies Record<string, Transition>;

/** Durations in seconds (Motion units). */
export const durations = {
  tap: 0.09,
  fast: 0.15,
  base: 0.25,
  slow: 0.45,
  celebrate: 1.2,
} as const;

export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  back: [0.34, 1.56, 0.64, 1],
} as const;
