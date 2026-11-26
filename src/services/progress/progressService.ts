import type { ProfessionId } from '../../content/types';
import { isProfessionId } from '../../content/professions';
import { careerLevel } from '../../lib/career';
import { dayKey, weekKey } from '../../lib/dates';
import { currentHearts, loseHeart as loseOne, MAX_HEARTS, REFILL_COST, type HeartsState } from '../../lib/hearts';
import { FREEZE_COST, lessonHoney, lessonXp, SCENARIO_HONEY, scenarioXp } from '../../lib/rewards';
import { applyActivity, EMPTY_STREAK, visibleStreak, type StreakState } from '../../lib/streak';
import { isNum, isRecord, isStr, isStrArray, readJSON, writeJSON } from '../storage';
import { earnedBadges, type BadgeId } from './badges';

export interface ProfessionProgress {
  completedLessons: string[];
  xp: number;
  completedScenarios: string[];
}

export interface AccountStats {
  totalXp: number;
  honey: number;
  streak: StreakState;
  hearts: HeartsState;
  badges: BadgeId[];
  lessonsDone: number;
  scenariosDone: number;
  perfectLessons: number;
  daily: { day: string; xp: number };
  weekly: { week: string; xp: number };
}

export interface ProgressSnapshot {
  stats: AccountStats;
  byProfession: Partial<Record<ProfessionId, ProfessionProgress>>;
}

export interface LessonSubmission {
  professionId: ProfessionId;
  lessonId: string;
  baseXp: number;
  mistakes: number;
  maxCombo: number;
  correct: number;
  total: number;
  durationMs: number;
}

export interface ScenarioSubmission {
  professionId: ProfessionId;
  scenarioId: string;
  score: number;
  hintsUsed: number;
}

export interface RewardResult {
  xpGained: number;
  honeyGained: number;
  streakBefore: number;
  streakAfter: number;
  streakIncreased: boolean;
  firstToday: boolean;
  levelBefore: number;
  levelAfter: number;
  newBadges: BadgeId[];
  dailyXp: number;
  snapshot: ProgressSnapshot;
}

export type SpendResult =
  | { ok: true; snapshot: ProgressSnapshot }
  | { ok: false; reason: 'not-enough-honey' | 'limit' | 'full' };

const KEY = 'progress';
const MAX_FREEZES = 2;

function defaultStats(now: Date): AccountStats {
  return {
    totalXp: 0,
    honey: 0,
    streak: { ...EMPTY_STREAK },
    hearts: { hearts: MAX_HEARTS, updatedAt: now.getTime() },
    badges: [],
    lessonsDone: 0,
    scenariosDone: 0,
    perfectLessons: 0,
    daily: { day: dayKey(now), xp: 0 },
    weekly: { week: weekKey(now), xp: 0 },
  };
}

const num = (v: unknown, fallback: number) => (isNum(v) && v >= 0 ? v : fallback);

function sanitizeStats(raw: unknown, now: Date): AccountStats {
  const d = defaultStats(now);
  if (!isRecord(raw)) return d;
  const streak = isRecord(raw.streak) ? raw.streak : {};
  const hearts = isRecord(raw.hearts) ? raw.hearts : {};
  const daily = isRecord(raw.daily) ? raw.daily : {};
  const weekly = isRecord(raw.weekly) ? raw.weekly : {};
  return {
    totalXp: num(raw.totalXp, 0),
    honey: num(raw.honey, 0),
    streak: {
      count: num(streak.count, 0),
      longest: num(streak.longest, 0),
      lastDay: isStr(streak.lastDay) ? streak.lastDay : null,
      freezes: Math.min(MAX_FREEZES, num(streak.freezes, 0)),
    },
    hearts: {
      hearts: Math.min(MAX_HEARTS, num(hearts.hearts, MAX_HEARTS)),
      updatedAt: num(hearts.updatedAt, now.getTime()),
    },
    badges: isStrArray(raw.badges) ? (raw.badges as BadgeId[]) : [],
    lessonsDone: num(raw.lessonsDone, 0),
    scenariosDone: num(raw.scenariosDone, 0),
    perfectLessons: num(raw.perfectLessons, 0),
    daily: { day: isStr(daily.day) ? daily.day : d.daily.day, xp: num(daily.xp, 0) },
    weekly: { week: isStr(weekly.week) ? weekly.week : d.weekly.week, xp: num(weekly.xp, 0) },
  };
}

function sanitize(raw: unknown, now: Date): ProgressSnapshot {
  const snap: ProgressSnapshot = { stats: defaultStats(now), byProfession: {} };
  if (!isRecord(raw)) return snap;
  snap.stats = sanitizeStats(raw.stats, now);
  if (isRecord(raw.byProfession)) {
    for (const [id, p] of Object.entries(raw.byProfession)) {
      if (!isProfessionId(id) || !isRecord(p)) continue;
      snap.byProfession[id] = {
        completedLessons: isStrArray(p.completedLessons) ? p.completedLessons : [],
        xp: num(p.xp, 0),
        completedScenarios: isStrArray(p.completedScenarios) ? p.completedScenarios : [],
      };
    }
  }
  return snap;
}

/** Roll daily/weekly counters and time-based hearts forward to `now`. */
function roll(snap: ProgressSnapshot, now: Date): ProgressSnapshot {
  const s = snap.stats;
  const today = dayKey(now);
  const week = weekKey(now);
  return {
    ...snap,
    stats: {
      ...s,
      daily: s.daily.day === today ? s.daily : { day: today, xp: 0 },
      weekly: s.weekly.week === week ? s.weekly : { week, xp: 0 },
      hearts: currentHearts(s.hearts, now.getTime()),
    },
  };
}

const emptyProfession = (): ProfessionProgress => ({ completedLessons: [], xp: 0, completedScenarios: [] });

export function createProgressService() {
  let memory: ProgressSnapshot | null = null;

  const load = (now: Date): ProgressSnapshot => {
    const base = memory ?? sanitize(readJSON<unknown>(KEY, null), now);
    return roll(structuredClone(base), now);
  };

  const save = (snap: ProgressSnapshot): ProgressSnapshot => {
    memory = structuredClone(snap);
    writeJSON(KEY, snap);
    return structuredClone(snap);
  };

  const reward = (
    snap: ProgressSnapshot,
    professionId: ProfessionId,
    now: Date,
    gain: { xp: number; honey: number },
    update: (p: ProfessionProgress, s: AccountStats) => void,
  ): RewardResult => {
    const today = dayKey(now);
    const prof = snap.byProfession[professionId] ?? emptyProfession();
    const stats = snap.stats;
    const levelBefore = careerLevel(prof.xp).index;
    const streakBefore = visibleStreak(stats.streak, today);
    const firstToday = stats.streak.lastDay !== today;
    const activity = applyActivity(stats.streak, today);

    prof.xp += gain.xp;
    update(prof, stats);
    stats.totalXp += gain.xp;
    stats.honey += gain.honey;
    stats.daily.xp += gain.xp;
    stats.weekly.xp += gain.xp;
    stats.streak = activity.state;
    snap.byProfession[professionId] = prof;

    const earned = earnedBadges({
      lessonsDone: stats.lessonsDone,
      perfectLessons: stats.perfectLessons,
      streakCount: stats.streak.count,
      scenariosDone: stats.scenariosDone,
      totalXp: stats.totalXp,
    });
    const newBadges = earned.filter((b) => !stats.badges.includes(b));
    stats.badges = [...stats.badges, ...newBadges];

    const saved = save(snap);
    return {
      xpGained: gain.xp,
      honeyGained: gain.honey,
      streakBefore,
      streakAfter: activity.state.count,
      streakIncreased: activity.increased,
      firstToday,
      levelBefore,
      levelAfter: careerLevel(prof.xp).index,
      newBadges,
      dailyXp: stats.daily.xp,
      snapshot: saved,
    };
  };

  return {
    async getSnapshot(now: Date = new Date()): Promise<ProgressSnapshot> {
      return save(load(now));
    },

    async submitLesson(sub: LessonSubmission, now: Date = new Date()): Promise<RewardResult> {
      const snap = load(now);
      const xp = lessonXp(sub.baseXp, sub);
      const honey = lessonHoney(sub);
      return reward(snap, sub.professionId, now, { xp, honey }, (p, s) => {
        if (!p.completedLessons.includes(sub.lessonId)) p.completedLessons.push(sub.lessonId);
        s.lessonsDone += 1;
        if (sub.mistakes === 0) s.perfectLessons += 1;
      });
    },

    async submitScenario(sub: ScenarioSubmission, now: Date = new Date()): Promise<RewardResult> {
      const snap = load(now);
      const xp = scenarioXp(sub.score, sub.hintsUsed);
      return reward(snap, sub.professionId, now, { xp, honey: SCENARIO_HONEY }, (p, s) => {
        if (!p.completedScenarios.includes(sub.scenarioId)) p.completedScenarios.push(sub.scenarioId);
        s.scenariosDone += 1;
      });
    },

    async loseHeart(nowMs: number = Date.now()): Promise<ProgressSnapshot> {
      const snap = load(new Date(nowMs));
      snap.stats.hearts = loseOne(snap.stats.hearts, nowMs);
      return save(snap);
    },

    async refillHearts(nowMs: number = Date.now()): Promise<SpendResult> {
      const snap = load(new Date(nowMs));
      if (currentHearts(snap.stats.hearts, nowMs).hearts >= MAX_HEARTS) return { ok: false, reason: 'full' };
      if (snap.stats.honey < REFILL_COST) return { ok: false, reason: 'not-enough-honey' };
      snap.stats.honey -= REFILL_COST;
      snap.stats.hearts = { hearts: MAX_HEARTS, updatedAt: nowMs };
      return { ok: true, snapshot: save(snap) };
    },

    async buyFreeze(now: Date = new Date()): Promise<SpendResult> {
      const snap = load(now);
      if (snap.stats.streak.freezes >= MAX_FREEZES) return { ok: false, reason: 'limit' };
      if (snap.stats.honey < FREEZE_COST) return { ok: false, reason: 'not-enough-honey' };
      snap.stats.honey -= FREEZE_COST;
      snap.stats.streak = { ...snap.stats.streak, freezes: snap.stats.streak.freezes + 1 };
      return { ok: true, snapshot: save(snap) };
    },

    async reset(now: Date = new Date()): Promise<ProgressSnapshot> {
      memory = null;
      return save({ stats: defaultStats(now), byProfession: {} });
    },
  };
}

export type ProgressService = ReturnType<typeof createProgressService>;
export const progressService = createProgressService();
export { MAX_FREEZES };
