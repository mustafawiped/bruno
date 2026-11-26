import { CHAT_INTENTS, EMAIL_SAMPLES, ERROR_RULES, SCENARIOS } from '../../content';
import { createMockBrain } from './mockBrain';
import type { BrunoBrain } from './types';

/** Phase 1 brain. Phase 2 swaps this export for an ApiBrain talking to the backend (Gemini). */
export const brain: BrunoBrain = createMockBrain({
  rules: ERROR_RULES,
  intents: CHAT_INTENTS,
  getScenario: (id) => SCENARIOS.find((s) => s.id === id) ?? null,
  emailSamples: EMAIL_SAMPLES,
  timing: { think: 900, token: 34 },
});

export type * from './types';
