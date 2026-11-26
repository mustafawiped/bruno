/** Lesson XP: base + 5 for a perfect lesson + 5 for a combo of five or more. */
export function lessonXp(base: number, r: { mistakes: number; maxCombo: number }): number {
  return base + (r.mistakes === 0 ? 5 : 0) + (r.maxCombo >= 5 ? 5 : 0);
}

/** Honey: 5 per lesson, 10 for a perfect one. */
export function lessonHoney(r: { mistakes: number }): number {
  return 5 + (r.mistakes === 0 ? 5 : 0);
}

/** Scenario XP: 5 per score point (1–5), minus 4 per hint, clamped to 15–40 (spec §10). */
export function scenarioXp(score: number, hints: number): number {
  return Math.max(15, Math.min(40, 21 + score * 5 - hints * 4));
}

export const FREEZE_COST = 40;
export const SCENARIO_HONEY = 10;
