import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readJSON, writeJSON, STORAGE_PREFIX } from './storage';
import { createProgressService } from './progress/progressService';
import { createProfileService } from './profile/profileService';
import { leagueTierFor } from './league/leagueService';

const at = (d: number, h = 12) => new Date(2026, 10, d, h, 0);

const submission = {
  professionId: 'developer' as const,
  lessonId: 'developer-u1-l1',
  baseXp: 15,
  mistakes: 1,
  maxCombo: 3,
  correct: 6,
  total: 7,
  durationMs: 120_000,
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('storage', () => {
  it('returns the fallback for invalid JSON', () => {
    localStorage.setItem(`${STORAGE_PREFIX}x`, '{not json');
    expect(readJSON('x', { ok: true })).toEqual({ ok: true });
  });

  it('returns false instead of throwing when writing fails', () => {
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(writeJSON('x', { a: 1 })).toBe(false);
  });
});

describe('progressService', () => {
  it('starts from defaults when stored progress is corrupted', async () => {
    localStorage.setItem(`${STORAGE_PREFIX}progress`, '{"stats": 42}');
    const snap = await createProgressService().getSnapshot(at(26));
    expect(snap.stats.hearts.hearts).toBe(5);
    expect(snap.stats.streak.count).toBe(0);
    expect(snap.byProfession).toEqual({});
  });

  it('still resolves when storage throws on write', async () => {
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const result = await createProgressService().submitLesson(submission, at(26));
    expect(result.xpGained).toBe(15);
  });

  it('starts the streak on the first lesson of the day only', async () => {
    const svc = createProgressService();
    const first = await svc.submitLesson(submission, at(26, 9));
    expect(first).toMatchObject({ firstToday: true, streakBefore: 0, streakAfter: 1, streakIncreased: true });
    const second = await svc.submitLesson({ ...submission, lessonId: 'developer-u1-l2' }, at(26, 10));
    expect(second).toMatchObject({ firstToday: false, streakAfter: 1, streakIncreased: false });
    const nextDay = await svc.submitLesson({ ...submission, lessonId: 'developer-u1-l3' }, at(27, 9));
    expect(nextDay).toMatchObject({ firstToday: true, streakAfter: 2 });
  });

  it('records a lesson once and adds XP, honey and daily XP', async () => {
    const svc = createProgressService();
    await svc.submitLesson(submission, at(26, 9));
    const again = await svc.submitLesson({ ...submission, mistakes: 0 }, at(26, 10));
    const dev = again.snapshot.byProfession.developer!;
    expect(dev.completedLessons).toEqual(['developer-u1-l1']);
    expect(again.xpGained).toBe(20);
    expect(dev.xp).toBe(35);
    expect(again.snapshot.stats.honey).toBe(15);
    expect(again.dailyXp).toBe(35);
  });

  it('resets daily XP on a new day and weekly XP on a new week', async () => {
    const svc = createProgressService();
    await svc.submitLesson(submission, at(29, 9));
    const monday = await svc.submitLesson(submission, at(30, 9));
    expect(monday.dailyXp).toBe(15);
    expect(monday.snapshot.stats.weekly.xp).toBe(15);
  });

  it('reports a career level-up from profession XP', async () => {
    localStorage.setItem(
      `${STORAGE_PREFIX}progress`,
      JSON.stringify({
        byProfession: { developer: { completedLessons: [], xp: 290, completedScenarios: [] } },
      }),
    );
    const result = await createProgressService().submitLesson(submission, at(26));
    expect(result).toMatchObject({ levelBefore: 0, levelAfter: 1 });
  });

  it('awards the first-lesson badge once', async () => {
    const svc = createProgressService();
    const first = await svc.submitLesson(submission, at(26, 9));
    expect(first.newBadges).toContain('first-lesson');
    const second = await svc.submitLesson(submission, at(26, 10));
    expect(second.newBadges).not.toContain('first-lesson');
  });

  it('loses hearts and refills them with honey', async () => {
    const svc = createProgressService();
    let snap = await svc.loseHeart(at(26).getTime());
    expect(snap.stats.hearts.hearts).toBe(4);
    expect(await svc.refillHearts(at(26).getTime())).toEqual({ ok: false, reason: 'not-enough-honey' });
    for (let i = 0; i < 5; i++) {
      await svc.submitLesson({ ...submission, lessonId: `developer-u1-l${i}`, mistakes: 0 }, at(26, 9));
    }
    const refill = await svc.refillHearts(at(26).getTime());
    expect(refill.ok).toBe(true);
    snap = await svc.getSnapshot(at(26));
    expect(snap.stats.hearts.hearts).toBe(5);
    expect(snap.stats.honey).toBe(0);
  });

  it('does not charge honey to refill hearts that are already full', async () => {
    const svc = createProgressService();
    for (let i = 0; i < 5; i++) {
      await svc.submitLesson({ ...submission, lessonId: `developer-u1-l${i}`, mistakes: 0 }, at(26, 9));
    }
    const honey = (await svc.getSnapshot(at(26))).stats.honey;
    expect(honey).toBeGreaterThanOrEqual(50);
    expect(await svc.refillHearts(at(26).getTime())).toEqual({ ok: false, reason: 'full' });
    expect((await svc.getSnapshot(at(26))).stats.honey).toBe(honey);
  });
});

describe('profileService', () => {
  it('returns null for a stored profile with an unknown profession', async () => {
    localStorage.setItem(`${STORAGE_PREFIX}profile`, JSON.stringify({ name: 'Ayşe', professionId: 'wizard' }));
    expect(await createProfileService().getProfile()).toBeNull();
  });

  it('saves and reads a profile with a generated Bruno ID', async () => {
    const svc = createProfileService();
    const saved = await svc.saveProfile({
      name: 'Ayşe',
      professionId: 'doctor',
      level: 'B1',
      goals: ['clients'],
      dailyGoalXp: 20,
    });
    expect(saved.brunoId).toMatch(/^\d{6}$/);
    expect(await svc.getProfile()).toEqual(saved);
  });

  it('defaults settings to sound on and microphone undecided', async () => {
    expect(await createProfileService().getSettings()).toEqual({ sound: true, micConsent: 'unknown' });
  });
});

describe('league tiers', () => {
  it('maps lifetime XP to honey tiers', () => {
    expect(leagueTierFor(0)).toBe('Çiçek');
    expect(leagueTierFor(600)).toBe('Çam');
    expect(leagueTierFor(5000)).toBe('Anzer');
  });
});
