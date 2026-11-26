import { CHAT_INTENTS, EMAIL_SAMPLES, ERROR_RULES, loadCourse, SCENARIOS } from '../../content';
import { isProfessionId } from '../../content/professions';
import type { Course, EmailSample, Lesson, ProfessionId, Scenario, Unit } from '../../content/types';

export interface LessonRef {
  course: Course;
  unit: Unit;
  lesson: Lesson;
}

const courseCache = new Map<ProfessionId, Promise<Course>>();

export const contentService = {
  getCourse(id: ProfessionId): Promise<Course> {
    let pending = courseCache.get(id);
    if (!pending) {
      pending = loadCourse(id);
      pending.catch(() => courseCache.delete(id));
      courseCache.set(id, pending);
    }
    return pending;
  },

  /** Lesson ids start with the profession id: `doctor-u1-l2`. */
  async findLesson(lessonId: string): Promise<LessonRef | null> {
    const professionId = lessonId.split('-u')[0];
    if (!isProfessionId(professionId)) return null;
    try {
      const course = await contentService.getCourse(professionId);
      for (const unit of course.units) {
        const lesson = unit.lessons.find((l) => l.id === lessonId);
        if (lesson) return { course, unit, lesson };
      }
    } catch {
      return null;
    }
    return null;
  },

  getScenario(id: string): Scenario | null {
    return SCENARIOS.find((s) => s.id === id) ?? null;
  },

  scenariosFor(professionId: ProfessionId): Scenario[] {
    return SCENARIOS.filter((s) => s.professionId === professionId);
  },

  emailSamplesFor(professionId: ProfessionId): EmailSample[] {
    const own = EMAIL_SAMPLES.filter((e) => e.professionId === professionId);
    return own.length ? own : EMAIL_SAMPLES;
  },

  get errorRules() {
    return ERROR_RULES;
  },

  get chatIntents() {
    return CHAT_INTENTS;
  },
};
