/**
 * Answer comparison for build/listen/speak exercises (spec §9.4 "Cevap normalizasyonu").
 */

const CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am',
  "you're": 'you are',
  "we're": 'we are',
  "they're": 'they are',
  "it's": 'it is',
  "that's": 'that is',
  "there's": 'there is',
  "he's": 'he is',
  "she's": 'she is',
  "what's": 'what is',
  "where's": 'where is',
  "who's": 'who is',
  "let's": 'let us',
  "i've": 'i have',
  "we've": 'we have',
  "you've": 'you have',
  "they've": 'they have',
  "i'll": 'i will',
  "we'll": 'we will',
  "you'll": 'you will',
  "it'll": 'it will',
  "they'll": 'they will',
  "he'll": 'he will',
  "she'll": 'she will',
  "i'd": 'i would',
  "we'd": 'we would',
  "you'd": 'you would',
  "they'd": 'they would',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "won't": 'will not',
  "wouldn't": 'would not',
  "shouldn't": 'should not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "hadn't": 'had not',
};

const APOSTROPHES = /[’‘`´]/g;

/** Lowercase, unify apostrophes, drop punctuation, collapse spaces, expand contractions. */
export function normalizeAnswer(text: string): string {
  const words = text
    .toLowerCase()
    .replace(APOSTROPHES, "'")
    .replace(/-/g, ' ')
    .replace(/[^\p{L}\p{N}'\s]/gu, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ''))
    .filter(Boolean);
  return words
    .map((w) => CONTRACTIONS[w] ?? w)
    .join(' ')
    .replace(/\bcan not\b/g, 'cannot');
}

/** Optimal string alignment distance: insert, delete, substitute, swap adjacent = 1 each. */
export function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d: number[][] = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[rows - 1][cols - 1];
}

export type Verdict = 'correct' | 'almost' | 'incorrect';

export interface AnswerCheck {
  verdict: Verdict;
  /** The accepted answer (original spelling) closest to the input. */
  closest: string;
}

/** Below this normalized length a one-letter change usually changes the meaning. */
const MIN_LENGTH_FOR_ALMOST = 8;

export interface CheckOptions {
  /**
   * Grade a one-letter slip as "almost". Only for typed or spoken input: word chips cannot hold
   * typos, so there a one-letter difference is a different word (e.g. "in" for "on").
   */
  allowTypos?: boolean;
}

export function checkAnswer(input: string, accepted: string[], { allowTypos = true }: CheckOptions = {}): AnswerCheck {
  const given = normalizeAnswer(input);
  let closest = accepted[0] ?? '';
  let best = Number.POSITIVE_INFINITY;
  for (const answer of accepted) {
    const distance = editDistance(given, normalizeAnswer(answer));
    if (distance < best) {
      best = distance;
      closest = answer;
    }
  }
  if (!given) return { verdict: 'incorrect', closest };
  if (best === 0) return { verdict: 'correct', closest };
  if (allowTypos && best === 1 && normalizeAnswer(closest).length >= MIN_LENGTH_FOR_ALMOST) {
    return { verdict: 'almost', closest };
  }
  return { verdict: 'incorrect', closest };
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A keyword matches where a word starts, so longer keywords also work as stems ("thank" finds
 * "thanks"). Short or numeric keywords must be the whole word: "pr" never matches "project".
 */
function keywordPattern(keyword: string): RegExp {
  const k = keyword.toLowerCase().replace(APOSTROPHES, "'").trim();
  const whole = k.length <= 3 || /^\d+$/.test(k);
  return new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(k)}${whole ? '(?![\\p{L}\\p{N}])' : ''}`, 'u');
}

/** Every group needs at least one of its keywords somewhere in the text (raw or normalized). */
export function matchKeywordGroups(text: string, groups: string[][]): { ok: boolean; missing: number[] } {
  const raw = text.toLowerCase().replace(APOSTROPHES, "'").replace(/\s+/g, ' ');
  const haystack = `${raw} | ${normalizeAnswer(text)}`;
  const missing = groups.flatMap((group, i) => (group.some((k) => keywordPattern(k).test(haystack)) ? [] : [i]));
  return { ok: missing.length === 0, missing };
}
