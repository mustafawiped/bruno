export const MAX_HEARTS = 5;
export const REFILL_MS = 4 * 60 * 60 * 1000;
export const REFILL_COST = 50;

export interface HeartsState {
  hearts: number;
  /** Start of the running refill interval (ms epoch). */
  updatedAt: number;
}

/** Apply time-based refills: one heart per REFILL_MS, capped at MAX_HEARTS. */
export function currentHearts(s: HeartsState, now: number): HeartsState {
  if (s.hearts >= MAX_HEARTS) return { hearts: MAX_HEARTS, updatedAt: s.updatedAt };
  const gained = Math.floor((now - s.updatedAt) / REFILL_MS);
  if (gained <= 0) return s;
  const hearts = Math.min(MAX_HEARTS, s.hearts + gained);
  return hearts >= MAX_HEARTS
    ? { hearts, updatedAt: now }
    : { hearts, updatedAt: s.updatedAt + gained * REFILL_MS };
}

export function loseHeart(s: HeartsState, now: number): HeartsState {
  const cur = currentHearts(s, now);
  if (cur.hearts <= 0) return { hearts: 0, updatedAt: cur.updatedAt };
  if (cur.hearts >= MAX_HEARTS) return { hearts: MAX_HEARTS - 1, updatedAt: now };
  return { hearts: cur.hearts - 1, updatedAt: cur.updatedAt };
}

export function msToNextHeart(s: HeartsState, now: number): number | null {
  const cur = currentHearts(s, now);
  if (cur.hearts >= MAX_HEARTS) return null;
  return cur.updatedAt + REFILL_MS - now;
}
