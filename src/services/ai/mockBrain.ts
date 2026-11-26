import type { ChatIntent, EmailSample, ErrorRule, Scenario, ScenarioGoal } from '../../content/types';
import { checkAnswer, matchKeywordGroups } from '../../lib/answerCheck';
import { hashString } from '../../lib/random';
import { scenarioXp } from '../../lib/rewards';
import type { BrunoMood } from '../../mascot/moods';
import type {
  BrunoBrain,
  ChatMessage,
  Correction,
  DebriefResult,
  EmailReview,
  EvaluateRequest,
  EvaluateResult,
  StreamEvent,
} from './types';

/**
 * Phase 1 stand-in for Gemini (spec §13 "MockBrain davranışı"): scripted scenario goals,
 * keyword checks, a known-error rule set and an honest intent table. Same contract as Phase 2.
 */

export const CHAT_SUGGESTIONS = [
  "Toplantıda 'anlamadım' nasıl derim?",
  'ASAP ne demek?',
  'Kibar bir e-postaya nasıl başlarım?',
  'Teslim tarihini uzatmak için ne yazarım?',
];

export interface MockBrainDeps {
  rules: ErrorRule[];
  intents: ChatIntent[];
  getScenario: (id: string) => Scenario | null;
  emailSamples: EmailSample[];
  /** Base delays in ms; 0 makes the mock instant (tests). */
  timing?: { think: number; token: number };
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (ms <= 0 || signal?.aborted) return resolve();
    const t = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(t);
        resolve();
      },
      { once: true },
    );
  });
}

const jitter = (ms: number) => (ms <= 0 ? 0 : ms * (0.7 + Math.random() * 0.6));
const tokens = (text: string) => text.match(/\S+\s*/g) ?? [];
const newId = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);

function safeRegex(source: string, flags: string): RegExp | null {
  try {
    return new RegExp(source, flags);
  } catch {
    return null;
  }
}

/**
 * The replacement for one match, computed against the whole text so lookaheads and lookbehinds
 * still see their context (re-running the rule on the matched slice alone would fail them).
 */
function replacementAt(text: string, sticky: RegExp, index: number, length: number, replacement: string): string {
  sticky.lastIndex = index;
  const replaced = text.replace(sticky, replacement);
  return replaced.slice(index, replaced.length - (text.length - index - length));
}

export function findCorrections(text: string, rules: ErrorRule[]): Correction[] {
  const out: Correction[] = [];
  for (const rule of rules) {
    const flags = rule.flags ?? 'gi';
    const global = safeRegex(rule.pattern, flags.includes('g') ? flags : `${flags}g`);
    const sticky = safeRegex(rule.pattern, `${flags.replace(/[gy]/g, '')}y`);
    if (!global || !sticky) continue;
    for (const m of text.matchAll(global)) {
      if (!m[0]) continue;
      const to = replacementAt(text, sticky, m.index, m[0].length, rule.replacement);
      if (to !== m[0] && !out.some((c) => c.from === m[0] && c.to === to)) {
        out.push({ from: m[0], to, reasonTr: rule.reasonTr });
      }
    }
  }
  return out;
}

export function applyRules(text: string, rules: ErrorRule[]): string {
  return rules.reduce((t, r) => {
    const re = safeRegex(r.pattern, r.flags ?? 'gi');
    return re ? t.replace(re, r.replacement) : t;
  }, text);
}

function matchesGoal(goal: ScenarioGoal, text: string): boolean {
  return goal.patterns.some((p) => safeRegex(p, 'i')?.test(text) ?? false);
}

function goalsMet(scenario: Scenario, history: ChatMessage[]): Set<string> {
  const met = new Set<string>();
  for (const m of history) {
    if (m.role !== 'user') continue;
    for (const g of scenario.goals) if (matchesGoal(g, m.text)) met.add(g.id);
  }
  return met;
}

const PRAISE = ['Harika, tam isabet.', 'Çok doğal duruyor.', 'Bu cümle işe hazır.'];

function feedbackFor(verdict: EvaluateResult['verdict'], corrections: Correction[], answer: string, partial: boolean): string {
  if (verdict === 'correct') return PRAISE[hashString(answer) % PRAISE.length];
  if (verdict === 'almost' && corrections.length) {
    const c = corrections[0];
    return `Neredeyse. "${c.from}" yerine "${c.to}" de, tamam.`;
  }
  if (verdict === 'almost') return 'Yaklaştın. Örnek cevapla karşılaştır.';
  if (partial) return 'Durumun istediği bir parça eksik. Örnek cevaba göz at, sonra tekrar dene.';
  return 'Bu sefer olmadı. Örnek cevaba göz at, sonra tekrar dene.';
}

const POLITE = /\b(please|could you|would you|thank|appreciate|kind regards|best regards)\b/i;

export function createMockBrain(deps: MockBrainDeps): BrunoBrain {
  const timing = deps.timing ?? { think: 900, token: 32 };

  async function* speak(
    text: string,
    signal: AbortSignal | undefined,
  ): AsyncGenerator<StreamEvent, boolean> {
    yield { type: 'mood', mood: 'talking' };
    for (const token of tokens(text)) {
      if (signal?.aborted) return false;
      yield { type: 'token', text: token };
      await wait(jitter(timing.token), signal);
    }
    return !signal?.aborted;
  }

  return {
    async evaluate(req: EvaluateRequest, signal?: AbortSignal): Promise<EvaluateResult> {
      await wait(jitter(timing.think), signal);
      const corrections = findCorrections(req.userAnswer, deps.rules);
      let verdict: EvaluateResult['verdict'];
      let score: number;
      let partial = false;
      if (req.acceptedAnswers?.length) {
        verdict = checkAnswer(req.userAnswer, req.acceptedAnswers).verdict;
        score = verdict === 'correct' ? 100 : verdict === 'almost' ? 75 : 20;
      } else if (req.keywordGroups?.length) {
        // Every part the situation asks for must be there; half an answer is not "almost".
        const m = matchKeywordGroups(req.userAnswer, req.keywordGroups);
        const hit = req.keywordGroups.length - m.missing.length;
        verdict = m.ok ? 'correct' : 'incorrect';
        partial = !m.ok && hit > 0;
        score = Math.round((hit / req.keywordGroups.length) * 100);
      } else {
        verdict = req.userAnswer.trim() ? 'almost' : 'incorrect';
        score = 50;
      }
      if (verdict === 'correct' && corrections.length) {
        verdict = 'almost';
        score = Math.min(score, 80);
      }
      const mood: BrunoMood = verdict === 'correct' ? 'happy' : verdict === 'almost' ? 'idle' : 'oops';
      return {
        verdict,
        score,
        feedbackTr: feedbackFor(verdict, corrections, req.userAnswer, partial),
        corrections,
        betterVersions: req.sampleAnswers ?? req.acceptedAnswers?.slice(0, 1) ?? [],
        mood,
      };
    },

    async reviewEmail(text: string, _ctx, signal?: AbortSignal): Promise<EmailReview> {
      await wait(jitter(timing.think), signal);
      const sample = deps.emailSamples.find((s) => s.draft.trim() === text.trim());
      if (sample) return { ...sample.review, mood: 'oops' };
      const changes = findCorrections(text, deps.rules);
      return {
        correctedText: applyRules(text, deps.rules),
        changes,
        toneTr: POLITE.test(text)
          ? 'Ton kibar ve net.'
          : 'Ton biraz sert olabilir. "Could you…" ya da "Thank you for…" gibi kibar kalıplar ekleyebilirsin.',
        mood: changes.length ? 'oops' : 'happy',
      };
    },

    async *roleplayTurn(scenarioId, history, userText, _ctx, signal) {
      const scenario = deps.getScenario(scenarioId);
      if (!scenario) {
        yield { type: 'error', messageTr: 'Bu senaryo bulunamadı.' };
        return;
      }
      const before = goalsMet(scenario, history);
      const newly = scenario.goals.filter((g) => !before.has(g.id) && matchesGoal(g, userText));
      yield { type: 'mood', mood: 'thinking' };
      await wait(jitter(timing.think), signal);
      if (signal?.aborted) return;
      for (const g of newly) yield { type: 'goal', goalId: g.id, done: true };

      const finished = scenario.goals.every((g) => before.has(g.id) || newly.includes(g));
      let en: string;
      let tr: string;
      if (newly.length) {
        en = newly.map((g) => g.reply.en).join(' ');
        tr = newly.map((g) => g.reply.tr).join(' ');
      } else {
        const turn = history.filter((m) => m.role === 'user').length;
        const f = scenario.fallbacks[turn % scenario.fallbacks.length];
        en = f.en;
        tr = f.tr;
      }
      if (finished) {
        en = `${en} ${scenario.closing.en}`;
        tr = `${tr} ${scenario.closing.tr}`;
      }
      const completed = yield* speak(en, signal);
      if (!completed) return;
      yield { type: 'mood', mood: finished ? 'proud' : newly.length ? 'happy' : 'idle' };
      yield { type: 'done', message: { id: newId(), role: 'bruno', text: en, translationTr: tr }, finished };
    },

    async *chat(_history, userText, ctx, signal) {
      yield { type: 'mood', mood: 'thinking' };
      await wait(jitter(timing.think), signal);
      if (signal?.aborted) return;
      const candidates = [
        ...deps.intents.filter((i) => i.professionId === ctx.professionId),
        ...deps.intents.filter((i) => !i.professionId),
      ];
      const intent = candidates.find((i) => i.patterns.some((p) => safeRegex(p, 'i')?.test(userText)));
      const text = intent ? intent.answerTr : 'Bu soruyu şu an yanıtlayamıyorum. Şunlardan birini sorabilirsin:';
      const completed = yield* speak(text, signal);
      if (!completed) return;
      yield { type: 'mood', mood: 'idle' };
      yield {
        type: 'done',
        message: { id: newId(), role: 'bruno', text, phrases: intent?.phrases },
        suggestions: intent ? undefined : CHAT_SUGGESTIONS.slice(0, 3),
      };
    },

    async debrief(scenarioId, history, _ctx, hintsUsed): Promise<DebriefResult> {
      const scenario = deps.getScenario(scenarioId);
      if (!scenario) return { goals: [], score: 1, corrections: [], xp: scenarioXp(1, hintsUsed), mood: 'idle' };
      const met = goalsMet(scenario, history);
      const goals = scenario.goals.map((g) => ({ id: g.id, labelTr: g.labelTr, done: met.has(g.id) }));
      const doneCount = goals.filter((g) => g.done).length;
      const score = Math.max(1, Math.min(5, Math.round((doneCount / goals.length) * 5)));
      const userText = history.filter((m) => m.role === 'user').map((m) => m.text).join('\n');
      return {
        goals,
        score,
        corrections: findCorrections(userText, deps.rules),
        xp: scenarioXp(score, hintsUsed),
        mood: score >= 4 ? 'celebrate' : score >= 2 ? 'proud' : 'idle',
      };
    },

    async hint(scenarioId, history): Promise<string> {
      const scenario = deps.getScenario(scenarioId);
      if (!scenario) return '';
      const met = goalsMet(scenario, history);
      return (scenario.goals.find((g) => !met.has(g.id)) ?? scenario.goals[0]).hint;
    },
  };
}
