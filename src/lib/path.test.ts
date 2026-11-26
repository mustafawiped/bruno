import { describe, expect, it } from 'vitest';
import type { Course, Lesson } from '../content/types';
import { buildPath, nextLessonId } from './path';

const lesson = (id: string): Lesson => ({ id, titleTr: id, xp: 15, exercises: [] });

const course: Course = {
  professionId: 'developer',
  units: [
    {
      id: 'developer-u1',
      index: 1,
      titleEn: 'Daily standup',
      titleTr: 'Günlük toplantı',
      guide: [],
      lessons: [lesson('developer-u1-l1'), lesson('developer-u1-l2'), lesson('developer-u1-l3')],
      scenarioId: 'developer-standup',
    },
    { id: 'developer-u2', index: 2, titleEn: 'Code review', titleTr: 'Kod incelemesi', guide: [], lessons: [], comingSoon: true },
  ],
};

const states = (completed: string[], scenarios: string[] = []) =>
  buildPath(course, completed, scenarios).units[0].nodes.map((n) => `${n.id}:${n.state}`);

describe('buildPath', () => {
  it('makes the first lesson current and locks the rest on a fresh start', () => {
    expect(states([])).toEqual([
      'developer-u1-l1:current',
      'developer-u1-l2:locked',
      'developer-u1-l3:locked',
      'developer-standup:locked',
    ]);
  });

  it('opens the scenario after every lesson of the unit is done', () => {
    expect(states(['developer-u1-l1', 'developer-u1-l2', 'developer-u1-l3']).at(-1)).toBe('developer-standup:current');
  });

  it('has no current node once the scenario is done', () => {
    const path = buildPath(course, ['developer-u1-l1', 'developer-u1-l2', 'developer-u1-l3'], ['developer-standup']);
    expect(path.current).toBeNull();
    expect(path.units[0].nodes.every((n) => n.state === 'done')).toBe(true);
  });

  it('keeps an out-of-order completion done and makes the earliest missing lesson current', () => {
    expect(states(['developer-u1-l2'])).toEqual([
      'developer-u1-l1:current',
      'developer-u1-l2:done',
      'developer-u1-l3:locked',
      'developer-standup:locked',
    ]);
  });

  it('gives coming-soon units no nodes', () => {
    expect(buildPath(course, [], []).units[1].nodes).toEqual([]);
  });

  it('numbers lessons within their unit', () => {
    const node = buildPath(course, [], []).units[0].nodes[1];
    expect(node).toMatchObject({ kind: 'lesson', lessonIndex: 2, lessonCount: 3 });
  });
});

describe('nextLessonId', () => {
  it('returns the first lesson not yet completed', () => {
    expect(nextLessonId(course, ['developer-u1-l1'])).toBe('developer-u1-l2');
  });

  it('returns null when all lessons are done', () => {
    expect(nextLessonId(course, ['developer-u1-l1', 'developer-u1-l2', 'developer-u1-l3'])).toBeNull();
  });
});
