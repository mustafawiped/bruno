import { dayKey, daysBetween, hoursLeftToday } from './dates';

/** Streak = Turkish tea glass (spec §10). Freezes = "kış uykusu". */
export interface StreakState {
  count: number;
  longest: number;
  lastDay: string | null;
  freezes: number;
}

export const EMPTY_STREAK: StreakState = { count: 0, longest: 0, lastDay: null, freezes: 0 };

export interface ActivityResult {
  state: StreakState;
  increased: boolean;
  usedFreezes: number;
}

/** Record a finished lesson on `today` (a `dayKey`). */
export function applyActivity(s: StreakState, today: string): ActivityResult {
  if (s.lastDay === today) return { state: s, increased: false, usedFreezes: 0 };
  if (s.lastDay && daysBetween(s.lastDay, today) < 0) {
    return { state: s, increased: false, usedFreezes: 0 };
  }
  let count = 1;
  let freezes = s.freezes;
  let usedFreezes = 0;
  if (s.lastDay) {
    const missed = daysBetween(s.lastDay, today) - 1;
    if (missed <= s.freezes) {
      usedFreezes = missed;
      freezes = s.freezes - missed;
      count = s.count + 1;
    }
  }
  return {
    state: { count, longest: Math.max(s.longest, count), lastDay: today, freezes },
    increased: true,
    usedFreezes,
  };
}

export type StreakStatus = 'done-today' | 'pending' | 'at-risk' | 'broken' | 'none';

/** "at-risk" = the tea is getting cold: under 4 hours left today. */
export function streakStatus(s: StreakState, now: Date): StreakStatus {
  if (!s.lastDay || s.count === 0) return 'none';
  const today = dayKey(now);
  if (s.lastDay === today) return 'done-today';
  const missed = daysBetween(s.lastDay, today) - 1;
  if (missed > s.freezes) return 'broken';
  return hoursLeftToday(now) < 4 ? 'at-risk' : 'pending';
}

export function visibleStreak(s: StreakState, today: string): number {
  if (!s.lastDay) return 0;
  const missed = daysBetween(s.lastDay, today) - 1;
  return missed > s.freezes ? 0 : s.count;
}
