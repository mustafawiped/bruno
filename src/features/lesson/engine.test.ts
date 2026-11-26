import { describe, expect, it } from 'vitest';
import type { Exercise, Lesson } from '../../content/types';
import { buildQueue, canCheck, engineReducer, initialEngineState, progressOf, type EngineState } from './engine';

const intro: Exercise = { id: 'l-e1', type: 'intro', phrase: { en: "I'm blocked.", tr: 'Engelim var.' } };
const choice: Exercise = { id: 'l-e2', type: 'choice', promptTr: 'Seç', options: ['a', 'b', 'c'], answer: 0, explainTr: 'Açıklama' };
const build: Exercise = { id: 'l-e3', type: 'build', promptTr: 'Kur', answers: ['I have a blocker'], distractors: ['the', 'meeting'] };
const speak: Exercise = { id: 'l-e4', type: 'speak', phrase: { en: 'It is on track.', tr: 'Planlandığı gibi.' } };

const lesson: Lesson = { id: 'l', titleTr: 'Test', xp: 15, exercises: [intro, choice, build, speak] };

const ok = { verdict: 'correct' as const };
const bad = { verdict: 'incorrect' as const, correctAnswer: 'a' };

const keyOf = (s: EngineState) => s.queue[s.index].key;
const advance = (s: EngineState) => engineReducer(s, { type: 'advance', key: keyOf(s) });

function answerAndCheck(state: EngineState, result: { verdict: 'correct' | 'almost' | 'incorrect' }) {
  let s = engineReducer(state, { type: 'answer', key: keyOf(state), answer: { kind: 'index', index: 0 } });
  s = engineReducer(s, { type: 'checkStart' });
  return engineReducer(s, { type: 'checkResult', result });
}

describe('buildQueue', () => {
  it('drops speak exercises when speech recognition is unavailable', () => {
    expect(buildQueue(lesson, { stt: false }).map((q) => q.exercise.id)).toEqual(['l-e1', 'l-e2', 'l-e3']);
    expect(buildQueue(lesson, { stt: true })).toHaveLength(4);
  });
});

describe('engineReducer', () => {
  const start = () => initialEngineState(buildQueue(lesson, { stt: false }));

  it('marks an intro solved without touching the combo', () => {
    const s = advance(start());
    expect(s.index).toBe(1);
    expect(s.combo).toBe(0);
    expect(progressOf(s)).toBeCloseTo(1 / 3);
  });

  it('cannot check before an answer exists', () => {
    const s = advance(start());
    expect(canCheck(s)).toBe(false);
    expect(engineReducer(s, { type: 'checkStart' })).toBe(s);
  });

  it('ignores a second check while one is in flight', () => {
    let s = advance(start());
    s = engineReducer(s, { type: 'answer', key: keyOf(s), answer: { kind: 'index', index: 1 } });
    const checking = engineReducer(s, { type: 'checkStart' });
    expect(checking.status).toBe('checking');
    expect(engineReducer(checking, { type: 'checkStart' })).toBe(checking);
  });

  it('re-queues a wrong answer at the end without advancing progress', () => {
    let s = advance(start());
    s = answerAndCheck(s, bad);
    expect(s.status).toBe('feedback');
    expect(s.mistakes).toBe(1);
    expect(s.queue.at(-1)?.exercise.id).toBe('l-e2');
    expect(s.queue).toHaveLength(4);
    expect(progressOf(s)).toBeCloseTo(1 / 3);
  });

  it('counts almost as solved and grows the combo', () => {
    let s = advance(start());
    s = answerAndCheck(s, { verdict: 'almost' });
    expect(s.combo).toBe(1);
    expect(progressOf(s)).toBeCloseTo(2 / 3);
  });

  it('reaches full progress only after every original exercise is solved', () => {
    let s = advance(start());
    s = answerAndCheck(s, bad);
    s = engineReducer(s, { type: 'continue' });
    s = answerAndCheck(s, ok);
    s = engineReducer(s, { type: 'continue' });
    expect(progressOf(s)).toBeCloseTo(2 / 3);
    expect(s.status).toBe('answering');
    s = answerAndCheck(s, ok);
    expect(progressOf(s)).toBe(1);
    s = engineReducer(s, { type: 'continue' });
    expect(s.status).toBe('done');
    expect(s.maxCombo).toBe(2);
  });

  it('ignores an advance meant for an exercise that is no longer current', () => {
    const s0 = start();
    const stale = s0.queue[0].key;
    const s1 = engineReducer(s0, { type: 'advance', key: stale });
    expect(s1.index).toBe(1);
    expect(engineReducer(s1, { type: 'advance', key: stale })).toBe(s1);
  });

  it('ignores a late answer meant for an exercise that is no longer current', () => {
    const s0 = start();
    const stale = s0.queue[0].key;
    const s1 = engineReducer(s0, { type: 'advance', key: stale });
    expect(engineReducer(s1, { type: 'answer', key: stale, answer: { kind: 'text', text: 'late transcript' } })).toBe(s1);
  });

  it('skips as a mistake that comes back later', () => {
    let s = advance(start());
    s = engineReducer(s, { type: 'skip' });
    expect(s.status).toBe('feedback');
    expect(s.result?.skipped).toBe(true);
    expect(s.queue.at(-1)?.exercise.id).toBe('l-e2');
  });
});
