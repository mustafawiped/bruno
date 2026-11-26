import type { Exercise, Lesson } from '../../content/types';
import type { Correction } from '../../services/ai/types';

/** Lesson state machine (spec §9.4): answer → check → feedback → continue; wrong answers come back at the end. */

export type AnswerValue =
  | { kind: 'index'; index: number }
  | { kind: 'words'; words: string[] }
  | { kind: 'text'; text: string };

export interface CheckResult {
  verdict: 'correct' | 'almost' | 'incorrect';
  correctAnswer?: string;
  explainTr?: string;
  feedbackTr?: string;
  betterVersions?: string[];
  corrections?: Correction[];
  skipped?: boolean;
}

export interface QueueItem {
  exercise: Exercise;
  attempt: number;
  key: string;
}

export interface EngineState {
  queue: QueueItem[];
  index: number;
  status: 'answering' | 'checking' | 'feedback' | 'done';
  answer: AnswerValue | null;
  result: CheckResult | null;
  solved: string[];
  total: number;
  mistakes: number;
  combo: number;
  maxCombo: number;
  correctCount: number;
}

/**
 * `answer` and `advance` come from exercise views, sometimes late (a speech transcript, a timer),
 * so they carry the queue key of the exercise that sent them and are dropped once it is gone.
 */
export type EngineAction =
  | { type: 'answer'; key: string; answer: AnswerValue | null }
  | { type: 'checkStart' }
  | { type: 'checkResult'; result: CheckResult }
  | { type: 'continue' }
  | { type: 'skip' }
  | { type: 'advance'; key: string; mistakes?: number };

export function buildQueue(lesson: Lesson, caps: { stt: boolean }): QueueItem[] {
  return lesson.exercises
    .filter((e) => caps.stt || e.type !== 'speak')
    .map((exercise) => ({ exercise, attempt: 0, key: `${exercise.id}#0` }));
}

export function initialEngineState(queue: QueueItem[]): EngineState {
  return {
    queue,
    index: 0,
    status: queue.length ? 'answering' : 'done',
    answer: null,
    result: null,
    solved: [],
    total: new Set(queue.map((q) => q.exercise.id)).size,
    mistakes: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
  };
}

export function correctAnswerOf(e: Exercise): string | undefined {
  switch (e.type) {
    case 'choice':
    case 'fill':
      return e.options[e.answer];
    case 'build':
    case 'listen':
      return e.answers[0];
    case 'respond':
      return e.sampleAnswers[0];
    case 'speak':
    case 'intro':
      return e.phrase.en;
    case 'match':
      return undefined;
  }
}

function requeue(s: EngineState): QueueItem[] {
  const item = s.queue[s.index];
  const attempt = item.attempt + 1;
  return [...s.queue, { exercise: item.exercise, attempt, key: `${item.exercise.id}#${attempt}` }];
}

function markSolved(s: EngineState): string[] {
  const id = s.queue[s.index].exercise.id;
  return s.solved.includes(id) ? s.solved : [...s.solved, id];
}

function next(s: EngineState): EngineState {
  const index = s.index + 1;
  return {
    ...s,
    index,
    status: index >= s.queue.length ? 'done' : 'answering',
    answer: null,
    result: null,
  };
}

const isCurrent = (s: EngineState, key: string) => s.queue[s.index]?.key === key;

export function engineReducer(s: EngineState, a: EngineAction): EngineState {
  switch (a.type) {
    case 'answer':
      return s.status === 'answering' && isCurrent(s, a.key) ? { ...s, answer: a.answer } : s;

    case 'checkStart':
      return s.status === 'answering' && s.answer ? { ...s, status: 'checking' } : s;

    case 'checkResult': {
      if (s.status !== 'checking') return s;
      if (a.result.verdict === 'incorrect') {
        return { ...s, status: 'feedback', result: a.result, mistakes: s.mistakes + 1, combo: 0, queue: requeue(s) };
      }
      const combo = s.combo + 1;
      return {
        ...s,
        status: 'feedback',
        result: a.result,
        combo,
        maxCombo: Math.max(s.maxCombo, combo),
        correctCount: s.correctCount + 1,
        solved: markSolved(s),
      };
    }

    case 'skip': {
      if (s.status !== 'answering') return s;
      const exercise = s.queue[s.index].exercise;
      return {
        ...s,
        status: 'feedback',
        result: { verdict: 'incorrect', skipped: true, correctAnswer: correctAnswerOf(exercise) },
        mistakes: s.mistakes + 1,
        combo: 0,
        queue: requeue(s),
      };
    }

    case 'continue':
      return s.status === 'feedback' ? next(s) : s;

    case 'advance':
      if (s.status !== 'answering' || !isCurrent(s, a.key)) return s;
      return next({ ...s, solved: markSolved(s), mistakes: s.mistakes + (a.mistakes ?? 0) });
  }
}

export function progressOf(s: EngineState): number {
  return s.total === 0 ? 1 : s.solved.length / s.total;
}

export function canCheck(s: EngineState): boolean {
  return s.status === 'answering' && s.answer !== null;
}

/** Chips for build/listen: words of the canonical answer plus distractors, punctuation stripped. */
export function chipsFor(answers: string[], distractors: string[]): string[] {
  const words = answers[0]
    .replace(/[.,!?;:"“”]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return [...words, ...distractors];
}
