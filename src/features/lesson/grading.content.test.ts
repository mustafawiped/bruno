import { describe, expect, it } from 'vitest';
import type { BuildExercise, Course, ListenExercise, RespondExercise } from '../../content/types';
import { CHAT_INTENTS, EMAIL_SAMPLES, ERROR_RULES, SCENARIOS } from '../../content';
import { normalizeAnswer } from '../../lib/answerCheck';
import { createMockBrain } from '../../services/ai/mockBrain';
import type { LearnerContext } from '../../services/ai/types';
import { chipsFor } from './engine';
import { evaluateAnswer } from './evaluate';

/** Grading checked against every authored exercise: the traps a lesson teaches must never pass. */

const courses = Object.values(
  import.meta.glob<Course>('../../content/courses/*.ts', { import: 'course', eager: true }),
);
const exercises = courses.flatMap((c) => c.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)));
const chipExercises = exercises.filter((e): e is BuildExercise | ListenExercise => e.type === 'build' || e.type === 'listen');
const respondExercises = exercises.filter((e): e is RespondExercise => e.type === 'respond');

const ctx: LearnerContext = { professionId: 'developer', level: 'B1', goals: [], name: 'Deniz' };
const brain = createMockBrain({
  rules: ERROR_RULES,
  intents: CHAT_INTENTS,
  getScenario: (id) => SCENARIOS.find((s) => s.id === id) ?? null,
  emailSamples: EMAIL_SAMPLES,
  timing: { think: 0, token: 0 },
});

/** Every chip sequence one move away from the canonical answer: one chip swapped, added or left out. */
function nearMisses(e: BuildExercise | ListenExercise): string[][] {
  const words = chipsFor(e.answers, []);
  const accepted = new Set(e.answers.map(normalizeAnswer));
  const variants: string[][] = [];
  for (let i = 0; i < words.length; i++) {
    variants.push([...words.slice(0, i), ...words.slice(i + 1)]);
    for (const d of e.distractors) variants.push([...words.slice(0, i), d, ...words.slice(i + 1)]);
  }
  for (const d of e.distractors) for (let i = 0; i <= words.length; i++) variants.push([...words.slice(0, i), d, ...words.slice(i)]);
  return variants.filter((v) => v.length > 0 && !accepted.has(normalizeAnswer(v.join(' '))));
}

describe('grading the authored chip exercises', () => {
  it('has build and listen exercises to check', () => {
    expect(chipExercises.length).toBeGreaterThan(10);
  });

  it.each(chipExercises.map((e) => [e.id, e] as const))('%s accepts its own answers', async (_id, e) => {
    for (const answer of e.answers) {
      const words = chipsFor([answer], []);
      const r = await evaluateAnswer(e, { kind: 'words', words }, ctx);
      expect(r.verdict, answer).toBe('correct');
    }
  });

  it.each(chipExercises.map((e) => [e.id, e] as const))('%s rejects every near miss', async (_id, e) => {
    const passed: string[] = [];
    for (const words of nearMisses(e)) {
      const r = await evaluateAnswer(e, { kind: 'words', words }, ctx);
      if (r.verdict !== 'incorrect') passed.push(`${words.join(' ')} → ${r.verdict}`);
    }
    expect(passed).toEqual([]);
  });

  it('rejects the hotel floor trap from the hospitality course', async () => {
    const e = chipExercises.find((x) => x.id === 'hospitality-u1-l1-e4');
    expect(e).toBeDefined();
    const words = chipsFor(e!.answers, []).map((w) => (w === 'on' ? 'in' : w));
    expect((await evaluateAnswer(e!, { kind: 'words', words }, ctx)).verdict).toBe('incorrect');
  });
});

describe('grading the authored respond exercises', () => {
  it.each(respondExercises.map((e) => [e.id, e] as const))('%s accepts every sample answer', async (_id, e) => {
    for (const sample of e.sampleAnswers) {
      const r = await brain.evaluate({ exerciseId: e.id, userAnswer: sample, keywordGroups: e.keywordGroups, sampleAnswers: e.sampleAnswers, context: ctx });
      expect(r.verdict, sample).toBe('correct');
    }
  });

  it.each(respondExercises.filter((e) => e.keywordGroups.length > 1).map((e) => [e.id, e] as const))(
    '%s rejects an answer that covers a single keyword group',
    async (_id, e) => {
      const r = await brain.evaluate({ exerciseId: e.id, userAnswer: `${e.keywordGroups[0][0]}.`, keywordGroups: e.keywordGroups, context: ctx });
      expect(r.verdict).toBe('incorrect');
    },
  );
});
