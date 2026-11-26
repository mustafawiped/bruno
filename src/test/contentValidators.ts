/**
 * Structural checks for authored content (plan Task 11). Each returns a list of problems; empty = valid.
 * Test-only helpers: production code never imports this file.
 */
import type {
  ChatIntent,
  Course,
  EmailSample,
  ErrorRule,
  Exercise,
  Lesson,
  Scenario,
} from '../content/types';

const EMOJI = /\p{Extended_Pictographic}/u;

/** Chip tokens: split on spaces, strip sentence punctuation, keep apostrophes, lowercase. */
export function chipWords(sentence: string): string[] {
  return sentence
    .replace(/[.,!?;:"“”]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

function countWords(words: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const w of words) m.set(w, (m.get(w) ?? 0) + 1);
  return m;
}

function textProblems(where: string, text: string): string[] {
  const out: string[] = [];
  if (!text.trim()) out.push(`${where}: empty text`);
  if (EMOJI.test(text)) out.push(`${where}: contains emoji`);
  if ((text.match(/!/g) ?? []).length > 1) out.push(`${where}: more than one exclamation mark`);
  return out;
}

function chipPoolProblems(where: string, answers: string[], distractors: string[]): string[] {
  const out: string[] = [];
  if (answers.length === 0) return [`${where}: no answers`];
  if (distractors.length < 2 || distractors.length > 4) out.push(`${where}: needs 2–4 distractors`);
  const pool = countWords([...chipWords(answers[0]), ...distractors.flatMap(chipWords)]);
  for (const answer of answers) {
    const need = countWords(chipWords(answer));
    for (const [word, n] of need) {
      if ((pool.get(word) ?? 0) < n) out.push(`${where}: "${answer}" needs chip "${word}" not in pool`);
    }
  }
  if (chipWords(answers[0]).length > 9) out.push(`${where}: canonical answer longer than 9 words`);
  for (const d of distractors) {
    if (chipWords(answers[0]).includes(d.toLowerCase())) out.push(`${where}: distractor "${d}" duplicates an answer word`);
  }
  return out;
}

export function exerciseProblems(ex: Exercise): string[] {
  const where = ex.id;
  const out: string[] = [];
  switch (ex.type) {
    case 'intro':
      out.push(...textProblems(`${where}.phrase.en`, ex.phrase.en), ...textProblems(`${where}.phrase.tr`, ex.phrase.tr));
      break;
    case 'choice':
    case 'fill': {
      if (ex.options.length < 3 || ex.options.length > 4) out.push(`${where}: needs 3–4 options`);
      if (ex.answer < 0 || ex.answer >= ex.options.length) out.push(`${where}: answer index out of range`);
      if (new Set(ex.options.map((o) => o.toLowerCase())).size !== ex.options.length) out.push(`${where}: duplicate options`);
      out.push(...textProblems(`${where}.promptTr`, ex.promptTr), ...textProblems(`${where}.explainTr`, ex.explainTr));
      if (ex.type === 'fill') {
        const blanks = ex.context.lines.join('\n').split('___').length - 1;
        if (blanks !== 1) out.push(`${where}: context must contain exactly one ___ (found ${blanks})`);
      }
      break;
    }
    case 'build':
      out.push(...chipPoolProblems(where, ex.answers, ex.distractors), ...textProblems(`${where}.promptTr`, ex.promptTr));
      break;
    case 'listen':
      out.push(...chipPoolProblems(where, ex.answers, ex.distractors), ...textProblems(`${where}.tr`, ex.tr));
      break;
    case 'match': {
      if (ex.pairs.length < 4 || ex.pairs.length > 5) out.push(`${where}: needs 4–5 pairs`);
      if (new Set(ex.pairs.map((p) => p.en.toLowerCase())).size !== ex.pairs.length) out.push(`${where}: duplicate English terms`);
      if (new Set(ex.pairs.map((p) => p.tr.toLowerCase())).size !== ex.pairs.length) out.push(`${where}: duplicate Turkish terms`);
      break;
    }
    case 'respond': {
      if (ex.keywordGroups.length < 2 || ex.keywordGroups.length > 3) out.push(`${where}: needs 2–3 keyword groups`);
      for (const g of ex.keywordGroups) {
        if (g.length === 0) out.push(`${where}: empty keyword group`);
        for (const k of g) if (k !== k.toLowerCase()) out.push(`${where}: keyword "${k}" must be lowercase`);
      }
      if (ex.sampleAnswers.length < 2) out.push(`${where}: needs at least 2 sample answers`);
      for (const s of ex.sampleAnswers) {
        const low = s.toLowerCase();
        ex.keywordGroups.forEach((g, i) => {
          if (!g.some((k) => low.includes(k))) out.push(`${where}: sample "${s}" misses keyword group ${i}`);
        });
      }
      out.push(...textProblems(`${where}.situationTr`, ex.situationTr), ...textProblems(`${where}.explainTr`, ex.explainTr));
      break;
    }
    case 'speak':
      if (chipWords(ex.phrase.en).length > 8) out.push(`${where}: speak phrase longer than 8 words`);
      break;
  }
  return out;
}

export function lessonProblems(lesson: Lesson): string[] {
  const out: string[] = [];
  const n = lesson.exercises.length;
  if (n < 6 || n > 8) out.push(`${lesson.id}: needs 6–8 exercises (has ${n})`);
  const types = new Set(lesson.exercises.map((e) => e.type));
  if (types.size < 3) out.push(`${lesson.id}: needs at least 3 exercise types`);
  if (lesson.exercises.filter((e) => e.type === 'speak').length > 1) out.push(`${lesson.id}: more than one speak exercise`);
  if (lesson.xp < 10 || lesson.xp > 20) out.push(`${lesson.id}: xp must be 10–20`);
  lesson.exercises.forEach((e, i) => {
    if (e.id !== `${lesson.id}-e${i + 1}`) out.push(`${lesson.id}: exercise ${i + 1} id should be ${lesson.id}-e${i + 1}`);
    out.push(...exerciseProblems(e));
  });
  out.push(...textProblems(`${lesson.id}.titleTr`, lesson.titleTr));
  return out;
}

export function courseProblems(course: Course): string[] {
  const out: string[] = [];
  const pid = course.professionId;
  course.units.forEach((u, i) => {
    if (u.index !== i + 1) out.push(`${u.id}: index should be ${i + 1}`);
    if (u.id !== `${pid}-u${i + 1}`) out.push(`${u.id}: id should be ${pid}-u${i + 1}`);
    if (u.comingSoon && u.lessons.length > 0) out.push(`${u.id}: comingSoon unit must have no lessons`);
    if (!u.comingSoon && u.lessons.length === 0) out.push(`${u.id}: unit without lessons must be comingSoon`);
    if (!u.comingSoon && (u.guide.length < 5 || u.guide.length > 8)) out.push(`${u.id}: guide needs 5–8 notes`);
    u.lessons.forEach((l, j) => {
      if (l.id !== `${u.id}-l${j + 1}`) out.push(`${l.id}: id should be ${u.id}-l${j + 1}`);
      out.push(...lessonProblems(l));
    });
  });
  return out;
}

export function scenarioProblems(s: Scenario): string[] {
  const out: string[] = [];
  if (!s.id.startsWith(`${s.professionId}-`)) out.push(`${s.id}: id must start with ${s.professionId}-`);
  if (s.goals.length < 3 || s.goals.length > 4) out.push(`${s.id}: needs 3–4 goals`);
  if (s.fallbacks.length < 3) out.push(`${s.id}: needs at least 3 fallbacks`);
  for (const g of s.goals) {
    const regs: RegExp[] = [];
    for (const p of g.patterns) {
      try {
        regs.push(new RegExp(p, 'i'));
      } catch {
        out.push(`${s.id}.${g.id}: invalid pattern ${p}`);
      }
    }
    if (!regs.some((r) => r.test(g.hint))) out.push(`${s.id}.${g.id}: hint "${g.hint}" matches none of its patterns`);
    out.push(...textProblems(`${s.id}.${g.id}.labelTr`, g.labelTr));
  }
  return out;
}

export function applyRule(rule: ErrorRule, text: string): string {
  return text.replace(new RegExp(rule.pattern, rule.flags ?? 'gi'), rule.replacement);
}

export function ruleProblems(rules: ErrorRule[]): string[] {
  const out: string[] = [];
  if (rules.length < 25) out.push(`need at least 25 error rules (has ${rules.length})`);
  if (new Set(rules.map((r) => r.id)).size !== rules.length) out.push('duplicate rule ids');
  for (const r of rules) {
    try {
      const fixed = applyRule(r, r.example.wrong);
      if (fixed !== r.example.right) out.push(`${r.id}: "${r.example.wrong}" → "${fixed}", expected "${r.example.right}"`);
      if (applyRule(r, r.example.right) !== r.example.right) out.push(`${r.id}: rule changes its own correct example`);
    } catch {
      out.push(`${r.id}: invalid pattern`);
    }
  }
  return out;
}

export function intentProblems(intents: ChatIntent[]): string[] {
  const out: string[] = [];
  if (new Set(intents.map((i) => i.id)).size !== intents.length) out.push('duplicate intent ids');
  for (const it of intents) {
    for (const p of it.patterns) {
      try {
        new RegExp(p, 'i');
      } catch {
        out.push(`${it.id}: invalid pattern ${p}`);
      }
    }
    out.push(...textProblems(`${it.id}.answerTr`, it.answerTr));
  }
  return out;
}

export function emailProblems(samples: EmailSample[]): string[] {
  const out: string[] = [];
  for (const s of samples) {
    if (s.review.changes.length === 0) out.push(`${s.id}: review needs changes`);
    for (const c of s.review.changes) {
      if (!s.draft.includes(c.from)) out.push(`${s.id}: change.from "${c.from}" not in draft`);
      if (!s.review.correctedText.includes(c.to)) out.push(`${s.id}: change.to "${c.to}" not in corrected text`);
    }
  }
  return out;
}
