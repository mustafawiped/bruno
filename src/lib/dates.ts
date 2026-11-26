const DAY_MS = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day, `YYYY-MM-DD`. */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function keyToUtc(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/** Calendar days from `a` to `b` (DST-safe: computed on UTC dates of the keys). */
export function daysBetween(a: string, b: string): number {
  return Math.round((keyToUtc(b) - keyToUtc(a)) / DAY_MS);
}

export function addDays(key: string, n: number): string {
  const t = new Date(keyToUtc(key) + n * DAY_MS);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** ISO-8601 week, `YYYY-Www`. */
export function weekKey(d: Date): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - weekday);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((date.getTime() - yearStart) / DAY_MS + 1) / 7);
  return `${date.getUTCFullYear()}-W${pad(week)}`;
}

/** Milliseconds until next Monday 00:00 local time. */
export function msUntilWeekEnd(d: Date): number {
  const daysToMonday = (8 - d.getDay()) % 7 || 7;
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + daysToMonday);
  return end.getTime() - d.getTime();
}

export function hoursLeftToday(d: Date): number {
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return (end.getTime() - d.getTime()) / 3_600_000;
}
