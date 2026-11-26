import type { ChatIntent, Course, EmailSample, ProfessionId, Scenario } from './types';
import { ERROR_RULES } from './errorRules';

/** Lazy course loaders: one chunk per profession. */
const courseModules = import.meta.glob<Course>('./courses/*.ts', { import: 'course' });

export function loadCourse(id: ProfessionId): Promise<Course> {
  const loader = courseModules[`./courses/${id}.ts`];
  if (!loader) return Promise.reject(new Error(`No course for ${id}`));
  return loader();
}

const scenarioModules = import.meta.glob<Scenario[]>('./scenarios/*.ts', {
  import: 'scenarios',
  eager: true,
});
export const SCENARIOS: Scenario[] = Object.values(scenarioModules).flat();

const emailModules = import.meta.glob<EmailSample[]>('./email/*.ts', {
  import: 'emailSamples',
  eager: true,
});
export const EMAIL_SAMPLES: EmailSample[] = Object.values(emailModules).flat();

const intentModules = import.meta.glob<ChatIntent[]>('./intents/*.ts', {
  import: 'intents',
  eager: true,
});
export const CHAT_INTENTS: ChatIntent[] = Object.values(intentModules).flat();

export { ERROR_RULES };
