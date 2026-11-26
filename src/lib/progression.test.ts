import { describe, expect, it } from 'vitest';
import { careerLevel, careerTitle } from './career';
import { dayKey, daysBetween, hoursLeftToday, msUntilWeekEnd, weekKey } from './dates';
import { applyActivity, streakStatus, visibleStreak, type StreakState } from './streak';
import { currentHearts, loseHeart, MAX_HEARTS, msToNextHeart, REFILL_MS } from './hearts';
import { lessonHoney, lessonXp, scenarioXp } from './rewards';

describe('career levels', () => {
  it('maps XP to the six titles', () => {
    expect(careerLevel(0).titleTr).toBe('Stajyer');
    expect(careerLevel(299).titleTr).toBe('Stajyer');
    expect(careerLevel(300).titleTr).toBe('Junior');
    expect(careerLevel(1000).titleTr).toBe('Mid');
    expect(careerLevel(3000).titleTr).toBe('Senior');
    expect(careerLevel(7000).titleTr).toBe('Lead');
    expect(careerLevel(15000).titleTr).toBe('Uzman');
  });

  it('reports progress toward the next level and none at the top', () => {
    expect(careerLevel(150).progress).toBeCloseTo(0.5);
    expect(careerLevel(300).nextMinXp).toBe(1000);
    expect(careerLevel(20000).nextMinXp).toBeNull();
    expect(careerLevel(20000).progress).toBe(1);
  });

  it('combines the level with the profession name', () => {
    expect(careerTitle(1200, 'Yazılımcı')).toBe('Mid Yazılımcı');
  });
});

describe('dates', () => {
  it('builds local day keys', () => {
    expect(dayKey(new Date(2026, 10, 26, 23, 59))).toBe('2026-11-26');
    expect(dayKey(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
  });

  it('counts calendar days between keys, across months and years', () => {
    expect(daysBetween('2026-11-26', '2026-11-27')).toBe(1);
    expect(daysBetween('2026-11-30', '2026-12-01')).toBe(1);
    expect(daysBetween('2026-12-31', '2027-01-02')).toBe(2);
    expect(daysBetween('2026-11-26', '2026-11-26')).toBe(0);
  });

  it('builds ISO week keys', () => {
    expect(weekKey(new Date(2026, 10, 26))).toBe('2026-W48');
    expect(weekKey(new Date(2026, 0, 1))).toBe('2026-W01');
    expect(weekKey(new Date(2027, 0, 1))).toBe('2026-W53');
  });

  it('measures time to the end of the week and of the day', () => {
    expect(msUntilWeekEnd(new Date(2026, 10, 26, 12, 0))).toBe(84 * 3600_000);
    expect(hoursLeftToday(new Date(2026, 10, 26, 20, 0))).toBe(4);
  });
});

describe('streak', () => {
  const base: StreakState = { count: 5, longest: 8, lastDay: '2026-11-25', freezes: 0 };

  it('does not change on a second activity the same day', () => {
    const r = applyActivity({ ...base, lastDay: '2026-11-26' }, '2026-11-26');
    expect(r.state.count).toBe(5);
    expect(r.increased).toBe(false);
  });

  it('grows by one on the next day and keeps the longest record', () => {
    const r = applyActivity(base, '2026-11-26');
    expect(r.state.count).toBe(6);
    expect(r.state.longest).toBe(8);
    expect(r.increased).toBe(true);
    expect(applyActivity({ ...base, count: 8 }, '2026-11-26').state.longest).toBe(9);
  });

  it('spends freezes to cover missed days', () => {
    const r = applyActivity({ ...base, lastDay: '2026-11-23', freezes: 2 }, '2026-11-26');
    expect(r.state.count).toBe(6);
    expect(r.state.freezes).toBe(0);
    expect(r.usedFreezes).toBe(2);
  });

  it('restarts at one when freezes are not enough, without spending them', () => {
    const r = applyActivity({ ...base, lastDay: '2026-11-23', freezes: 1 }, '2026-11-26');
    expect(r.state.count).toBe(1);
    expect(r.state.freezes).toBe(1);
    expect(r.increased).toBe(true);
  });

  it('starts at one for the first activity ever', () => {
    const r = applyActivity({ count: 0, longest: 0, lastDay: null, freezes: 0 }, '2026-11-26');
    expect(r.state).toEqual({ count: 1, longest: 1, lastDay: '2026-11-26', freezes: 0 });
  });

  it('reports the status shown by the tea glass', () => {
    const at = (h: number) => new Date(2026, 10, 26, h, 0);
    expect(streakStatus({ ...base, lastDay: '2026-11-26' }, at(10))).toBe('done-today');
    expect(streakStatus(base, at(10))).toBe('pending');
    expect(streakStatus(base, at(21))).toBe('at-risk');
    expect(streakStatus({ ...base, lastDay: '2026-11-23' }, at(10))).toBe('broken');
    expect(streakStatus({ ...base, lastDay: '2026-11-23', freezes: 2 }, at(10))).toBe('pending');
    expect(streakStatus({ count: 0, longest: 0, lastDay: null, freezes: 0 }, at(10))).toBe('none');
  });

  it('shows zero for a broken streak', () => {
    expect(visibleStreak({ ...base, lastDay: '2026-11-20' }, '2026-11-26')).toBe(0);
    expect(visibleStreak(base, '2026-11-26')).toBe(5);
  });
});

describe('hearts', () => {
  it('refills one heart per interval and never exceeds the maximum', () => {
    expect(currentHearts({ hearts: 3, updatedAt: 0 }, REFILL_MS + 1)).toEqual({ hearts: 4, updatedAt: REFILL_MS });
    expect(currentHearts({ hearts: 4, updatedAt: 0 }, 3 * REFILL_MS).hearts).toBe(MAX_HEARTS);
  });

  it('starts the refill timer when a full stock loses a heart', () => {
    expect(loseHeart({ hearts: 5, updatedAt: 0 }, 1000)).toEqual({ hearts: 4, updatedAt: 1000 });
  });

  it('keeps the running timer when hearts were already missing', () => {
    expect(loseHeart({ hearts: 3, updatedAt: 500 }, 1000)).toEqual({ hearts: 2, updatedAt: 500 });
  });

  it('never goes below zero', () => {
    expect(loseHeart({ hearts: 0, updatedAt: 0 }, 10).hearts).toBe(0);
  });

  it('reports time to the next heart', () => {
    expect(msToNextHeart({ hearts: 5, updatedAt: 0 }, 10)).toBeNull();
    expect(msToNextHeart({ hearts: 2, updatedAt: 0 }, 1000)).toBe(REFILL_MS - 1000);
  });
});

describe('rewards', () => {
  it('adds bonuses for a perfect lesson and a long combo', () => {
    expect(lessonXp(15, { mistakes: 0, maxCombo: 6 })).toBe(25);
    expect(lessonXp(15, { mistakes: 2, maxCombo: 3 })).toBe(15);
    expect(lessonXp(10, { mistakes: 0, maxCombo: 2 })).toBe(15);
  });

  it('pays honey, doubled for a perfect lesson', () => {
    expect(lessonHoney({ mistakes: 0 })).toBe(10);
    expect(lessonHoney({ mistakes: 1 })).toBe(5);
  });

  it('clamps scenario XP between 15 and 40', () => {
    expect(scenarioXp(5, 0)).toBe(40);
    expect(scenarioXp(1, 3)).toBe(15);
    expect(scenarioXp(3, 1)).toBe(32);
  });
});
