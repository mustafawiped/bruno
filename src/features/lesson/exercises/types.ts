import type { Exercise, OutfitId } from '../../../content/types';
import type { BrunoMood } from '../../../mascot/moods';
import type { AnswerValue, CheckResult } from '../engine';

export interface ExerciseViewProps<E extends Exercise = Exercise> {
  exercise: E;
  /** True while checking or showing feedback: inputs freeze. */
  locked: boolean;
  result: CheckResult | null;
  onAnswer: (answer: AnswerValue | null) => void;
  /** For exercises without a check step (intro, match, skipped speak). */
  onAdvance: (mistakes?: number) => void;
  outfit: OutfitId;
  bruno: { mood: BrunoMood; nonce: number };
  onBrunoMood: (mood: BrunoMood, hold?: boolean) => void;
  /** Stable per queue item; seeds shuffles. */
  seed: string;
}
