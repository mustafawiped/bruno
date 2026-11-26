import type { Course, Unit } from '../content/types';

export type NodeState = 'done' | 'current' | 'locked';

export interface PathNode {
  kind: 'lesson' | 'scenario';
  id: string;
  unitId: string;
  titleTr: string;
  state: NodeState;
  /** 1-based position within the unit (scenario comes after the lessons). */
  lessonIndex: number;
  lessonCount: number;
  xp: number;
}

export interface PathUnit {
  unit: Unit;
  nodes: PathNode[];
}

export interface CoursePath {
  units: PathUnit[];
  current: PathNode | null;
}

const SCENARIO_XP_PREVIEW = 30;

/** Lessons unlock in order; the unit scenario opens after all its lessons. Exactly one node is current. */
export function buildPath(
  course: Course,
  completedLessons: readonly string[],
  completedScenarios: readonly string[],
): CoursePath {
  const done = new Set(completedLessons);
  const scenariosDone = new Set(completedScenarios);
  const found: { current: PathNode | null } = { current: null };

  const pick = (node: PathNode, isDone: boolean, available: boolean): PathNode => {
    if (isDone) return { ...node, state: 'done' };
    if (available && !found.current) {
      const current = { ...node, state: 'current' as const };
      found.current = current;
      return current;
    }
    return { ...node, state: 'locked' };
  };

  const units = course.units.map((unit): PathUnit => {
    if (unit.comingSoon) return { unit, nodes: [] };
    const count = unit.lessons.length;
    const nodes = unit.lessons.map((lesson, i) =>
      pick(
        {
          kind: 'lesson',
          id: lesson.id,
          unitId: unit.id,
          titleTr: lesson.titleTr,
          state: 'locked',
          lessonIndex: i + 1,
          lessonCount: count,
          xp: lesson.xp,
        },
        done.has(lesson.id),
        true,
      ),
    );
    if (unit.scenarioId) {
      nodes.push(
        pick(
          {
            kind: 'scenario',
            id: unit.scenarioId,
            unitId: unit.id,
            titleTr: 'Bruno ile senaryo',
            state: 'locked',
            lessonIndex: count + 1,
            lessonCount: count,
            xp: SCENARIO_XP_PREVIEW,
          },
          scenariosDone.has(unit.scenarioId),
          unit.lessons.every((l) => done.has(l.id)),
        ),
      );
    }
    return { unit, nodes };
  });

  return { units, current: found.current };
}

/** First lesson (in course order) not yet completed, or null. */
export function nextLessonId(course: Course, completedLessons: readonly string[]): string | null {
  const done = new Set(completedLessons);
  for (const unit of course.units) {
    if (unit.comingSoon) continue;
    const lesson = unit.lessons.find((l) => !done.has(l.id));
    if (lesson) return lesson.id;
  }
  return null;
}
