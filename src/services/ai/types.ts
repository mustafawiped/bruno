import type { Cefr, GoalId, Phrase, ProfessionId } from '../../content/types';
import type { BrunoMood } from '../../mascot/moods';

/** Frontend ↔ AI contract (spec §13). Phase 1: MockBrain. Phase 2: ApiBrain → backend → Gemini. */

export interface LearnerContext {
  professionId: ProfessionId;
  level: Cefr;
  goals: GoalId[];
  name: string;
}

export interface ChatMessage {
  id: string;
  role: 'bruno' | 'user';
  text: string;
  translationTr?: string;
  phrases?: Phrase[];
}

export interface Correction {
  from: string;
  to: string;
  reasonTr: string;
}

export interface EvaluateRequest {
  exerciseId: string;
  promptTr?: string;
  userAnswer: string;
  acceptedAnswers?: string[];
  keywordGroups?: string[][];
  sampleAnswers?: string[];
  context: LearnerContext;
}

export interface EvaluateResult {
  verdict: 'correct' | 'almost' | 'incorrect';
  score: number;
  feedbackTr: string;
  corrections: Correction[];
  betterVersions: string[];
  mood: BrunoMood;
}

export interface EmailReview {
  correctedText: string;
  changes: Correction[];
  toneTr: string;
  mood: BrunoMood;
}

export type StreamEvent =
  | { type: 'mood'; mood: BrunoMood }
  | { type: 'token'; text: string }
  | { type: 'goal'; goalId: string; done: boolean }
  | { type: 'done'; message: ChatMessage; finished?: boolean; suggestions?: string[] }
  | { type: 'error'; messageTr: string };

export interface DebriefResult {
  goals: { id: string; labelTr: string; done: boolean }[];
  score: number;
  corrections: Correction[];
  xp: number;
  mood: BrunoMood;
}

export interface BrunoBrain {
  evaluate(req: EvaluateRequest, signal?: AbortSignal): Promise<EvaluateResult>;
  reviewEmail(text: string, ctx: LearnerContext, signal?: AbortSignal): Promise<EmailReview>;
  roleplayTurn(
    scenarioId: string,
    history: ChatMessage[],
    userText: string,
    ctx: LearnerContext,
    signal?: AbortSignal,
  ): AsyncIterable<StreamEvent>;
  chat(history: ChatMessage[], userText: string, ctx: LearnerContext, signal?: AbortSignal): AsyncIterable<StreamEvent>;
  debrief(scenarioId: string, history: ChatMessage[], ctx: LearnerContext, hintsUsed: number): Promise<DebriefResult>;
  hint(scenarioId: string, history: ChatMessage[], ctx: LearnerContext): Promise<string>;
}
