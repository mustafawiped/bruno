import { ONE_SHOT_MS, type BrunoMood } from './moods';

/** Mascot mood plus `nonce`, which replays an animation when bumped. */
export interface MoodState {
  mood: BrunoMood;
  nonce: number;
  /** The mood stays until something else is played (held, or a looping mood). */
  held: boolean;
}

const isOneShot = (mood: BrunoMood) => Boolean(ONE_SHOT_MS[mood]);

export function initialMoodState(mood: BrunoMood): MoodState {
  return { mood, nonce: 0, held: !isOneShot(mood) };
}

/**
 * State after `play(mood, { hold })`. Asking again for the mood that is already showing and
 * staying (e.g. "listening" on every keystroke) changes nothing, so the head does not snap back.
 * A one-shot mood played without hold always replays.
 */
export function nextMood(s: MoodState, mood: BrunoMood, hold: boolean): MoodState {
  const stays = hold || !isOneShot(mood);
  if (stays && s.held && s.mood === mood) return s;
  return { mood, nonce: s.nonce + 1, held: stays };
}
