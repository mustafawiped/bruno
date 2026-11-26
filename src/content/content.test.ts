import { describe, expect, it } from 'vitest';
import type { ChatIntent, Course, EmailSample, Scenario } from './types';
import { CORE_PROFESSIONS, PROFESSIONS } from './professions';
import {
  courseProblems,
  emailProblems,
  intentProblems,
  ruleProblems,
  scenarioProblems,
} from '../test/contentValidators';

const courses = Object.values(
  import.meta.glob<Course>('./courses/*.ts', { import: 'course', eager: true }),
);
const scenarios = Object.values(
  import.meta.glob<Scenario[]>('./scenarios/*.ts', { import: 'scenarios', eager: true }),
).flat();
const intents = Object.values(
  import.meta.glob<ChatIntent[]>('./intents/*.ts', { import: 'intents', eager: true }),
).flat();
const emails = Object.values(
  import.meta.glob<EmailSample[]>('./email/*.ts', { import: 'emailSamples', eager: true }),
).flat();
const ruleModule = import.meta.glob<{ ERROR_RULES: import('./types').ErrorRule[] }>('./errorRules.ts', {
  eager: true,
});
const rules = Object.values(ruleModule)[0]?.ERROR_RULES ?? [];

describe('authored content', () => {
  it('has a course for every profession', () => {
    expect(courses.map((c) => c.professionId).sort()).toEqual(PROFESSIONS.map((p) => p.id).sort());
  });

  it.each(courses.map((c) => [c.professionId, c] as const))('course %s is structurally valid', (_id, course) => {
    expect(courseProblems(course)).toEqual([]);
  });

  it('uses globally unique unit, lesson and exercise ids', () => {
    const ids = courses.flatMap((c) =>
      c.units.flatMap((u) => [u.id, ...u.lessons.flatMap((l) => [l.id, ...l.exercises.map((e) => e.id)])]),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives core professions three lessons, a scenario, and two coming-soon units', () => {
    for (const id of CORE_PROFESSIONS) {
      const course = courses.find((c) => c.professionId === id);
      expect(course, id).toBeDefined();
      const [u1, u2, u3] = course!.units;
      expect(u1.lessons).toHaveLength(3);
      expect(scenarios.some((s) => s.id === u1.scenarioId), `${id} scenario`).toBe(true);
      expect(u2.comingSoon && u3.comingSoon, `${id} units 2–3`).toBe(true);
    }
  });

  it('gives every other profession at least one intro lesson', () => {
    for (const course of courses.filter((c) => !CORE_PROFESSIONS.includes(c.professionId))) {
      expect(course.units[0].lessons.length, course.professionId).toBeGreaterThanOrEqual(1);
    }
  });

  it.each(scenarios.map((s) => [s.id, s] as const))('scenario %s is valid', (_id, s) => {
    expect(scenarioProblems(s)).toEqual([]);
  });

  it('has valid error rules', () => {
    expect(ruleProblems(rules)).toEqual([]);
  });

  it('has valid chat intents, including a greeting', () => {
    expect(intentProblems(intents)).toEqual([]);
    expect(intents.length).toBeGreaterThanOrEqual(15);
    const greets = (text: string) => intents.some((i) => i.patterns.some((p) => new RegExp(p, 'i').test(text)));
    expect(greets('merhaba')).toBe(true);
    expect(greets('hello')).toBe(true);
  });

  it('has one valid email sample per core profession', () => {
    expect(emailProblems(emails)).toEqual([]);
    expect(emails.map((e) => e.professionId).sort()).toEqual([...CORE_PROFESSIONS].sort());
  });
});
