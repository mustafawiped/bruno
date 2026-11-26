export type BrunoMood =
  | 'idle'
  | 'wave'
  | 'listening'
  | 'thinking'
  | 'talking'
  | 'happy'
  | 'surprised'
  | 'oops'
  | 'celebrate'
  | 'proud'
  | 'sleepy';

/** One-shot moods return to `idle` after these durations (ms). Spec §6.4. */
export const ONE_SHOT_MS: Partial<Record<BrunoMood, number>> = {
  wave: 1900,
  happy: 950,
  surprised: 850,
  oops: 1350,
  proud: 1800,
};

/** Moods with open eyes, where blinking makes sense. */
export const OPEN_EYE_MOODS: ReadonlySet<BrunoMood> = new Set<BrunoMood>([
  'idle',
  'wave',
  'listening',
  'talking',
  'thinking',
  'surprised',
]);
