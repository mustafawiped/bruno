import { describe, expect, it } from 'vitest';
import { CHAT_INTENTS, EMAIL_SAMPLES, ERROR_RULES, SCENARIOS } from '../../content';
import { CORE_PROFESSIONS } from '../../content/professions';
import { applyRules, CHAT_SUGGESTIONS, createMockBrain, findCorrections } from './mockBrain';
import type { LearnerContext, StreamEvent } from './types';

const brain = createMockBrain({
  rules: ERROR_RULES,
  intents: CHAT_INTENTS,
  getScenario: (id) => SCENARIOS.find((s) => s.id === id) ?? null,
  emailSamples: EMAIL_SAMPLES,
  timing: { think: 0, token: 0 },
});

async function lastEvent(stream: AsyncIterable<StreamEvent>) {
  let last: StreamEvent | undefined;
  for await (const e of stream) last = e;
  return last;
}

describe('MockBrain with the real content', () => {
  it.each(CORE_PROFESSIONS)('answers every suggested question for %s without the fallback', async (professionId) => {
    const ctx: LearnerContext = { professionId, level: 'B1', goals: ['daily'], name: 'Deniz' };
    for (const question of CHAT_SUGGESTIONS) {
      const last = await lastEvent(brain.chat([], question, ctx));
      expect(last?.type, question).toBe('done');
      if (last?.type === 'done') expect(last.suggestions, question).toBeUndefined();
    }
  });

  it('returns the prepared review for each sample email', async () => {
    for (const sample of EMAIL_SAMPLES) {
      const ctx: LearnerContext = { professionId: sample.professionId, level: 'B1', goals: [], name: 'Deniz' };
      const review = await brain.reviewEmail(sample.draft, ctx);
      expect(review.correctedText).toBe(sample.review.correctedText);
    }
  });

  it.each(ERROR_RULES.map((r) => [r.id, r] as const))('reports rule %s on its own example', (_id, rule) => {
    const changes = findCorrections(rule.example.wrong, [rule]);
    expect(changes.length).toBeGreaterThan(0);
    expect(applyRules(rule.example.wrong, [rule])).not.toBe(rule.example.wrong);
  });

  it('explains every change it makes to a reviewed email', async () => {
    const draft =
      'Hi Sarah, I am working here since 2019 and I will send the report until Friday. Do you have any question?';
    const review = await brain.reviewEmail(draft, { professionId: 'developer', level: 'B1', goals: [], name: 'Deniz' });
    expect(review.changes.length).toBeGreaterThanOrEqual(3);
    for (const c of review.changes) expect(review.correctedText).toContain(c.to);
    expect(review.mood).toBe('oops');
  });

  it('lets each scenario be completed by its own hints', async () => {
    for (const s of SCENARIOS) {
      const ctx: LearnerContext = { professionId: s.professionId, level: 'B1', goals: [], name: 'Deniz' };
      const history = s.goals.map((g, i) => ({ id: String(i), role: 'user' as const, text: g.hint }));
      const result = await brain.debrief(s.id, history, ctx, 0);
      expect(result.score, s.id).toBe(5);
    }
  });
});
