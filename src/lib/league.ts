import { msUntilWeekEnd } from './dates';
import { hashString, initialsOf, mulberry32, shuffle } from './random';

/** League tiers named after Turkish honeys (spec §9.7). */
export const LEAGUE_TIERS = ['Çiçek', 'Kestane', 'Çam', 'Karakovan', 'Anzer'] as const;
export type LeagueTier = (typeof LEAGUE_TIERS)[number];

export const PROMOTE = 7;
export const DEMOTE = 5;
export const GROUP_SIZE = 30;

export interface Rival {
  id: string;
  name: string;
  initials: string;
  xp: number;
  isYou?: boolean;
}

export interface BoardRow extends Rival {
  rank: number;
  zone: 'up' | 'stay' | 'down';
}

const FIRST_NAMES = [
  'Ayşe', 'Mehmet', 'Zeynep', 'Emre', 'Elif', 'Can', 'Deniz', 'Burak', 'Selin', 'Mert',
  'Ece', 'Kerem', 'Ceren', 'Onur', 'Gizem', 'Barış', 'Melis', 'Tolga', 'Derya', 'Arda',
  'İrem', 'Kaan', 'Buse', 'Oğuz', 'Nil', 'Serkan', 'Pelin', 'Umut', 'Damla', 'Yiğit',
  'Ebru', 'Cem', 'Seda', 'Alp', 'Gül', 'Furkan', 'Aslı', 'Eren', 'Şule', 'Berk',
];
const SURNAME_INITIALS = ['A', 'B', 'C', 'Ç', 'D', 'E', 'G', 'K', 'O', 'Ö', 'S', 'Ş', 'T', 'U', 'Y'];

/** Deterministic weekly rivals: XP grows as the week progresses. */
export function mockRivals(seed: string, now: Date): Rival[] {
  const rand = mulberry32(hashString(seed));
  const weekShare = 1 - msUntilWeekEnd(now) / (7 * 86_400_000);
  return shuffle(FIRST_NAMES, rand)
    .slice(0, GROUP_SIZE - 1)
    .map((first, i) => {
      const initial = SURNAME_INITIALS[Math.floor(rand() * SURNAME_INITIALS.length)];
      const weeklyPace = 60 + rand() * 900;
      const xp = Math.round(weeklyPace * Math.max(0.04, weekShare) * (0.5 + rand() * 0.5));
      return { id: `r${i}`, name: `${first} ${initial}.`, initials: `${first[0]}${initial}`, xp };
    });
}

export function rankBoard(rivals: Rival[], you: { name: string; xp: number }): BoardRow[] {
  const me: Rival = { id: 'you', name: you.name, initials: initialsOf(you.name), xp: you.xp, isYou: true };
  const sorted = [...rivals, me].sort(
    (a, b) => b.xp - a.xp || Number(Boolean(b.isYou)) - Number(Boolean(a.isYou)),
  );
  const n = sorted.length;
  return sorted.map((r, i) => ({
    ...r,
    rank: i + 1,
    zone: i < PROMOTE ? 'up' : i >= n - DEMOTE ? 'down' : 'stay',
  }));
}
