/**
 * Content schema for Bruno (spec §12, §14.3).
 * UI text is Turkish; learning content is English.
 */

export type ProfessionId =
  | 'developer'
  | 'it'
  | 'doctor'
  | 'nurse'
  | 'engineer'
  | 'lawyer'
  | 'aviation'
  | 'hospitality'
  | 'chef'
  | 'sales'
  | 'trade'
  | 'finance';

export type OutfitId = ProfessionId | 'none';
export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type GoalId = 'interview' | 'daily' | 'abroad' | 'promotion' | 'presentation' | 'clients';

export interface Phrase {
  en: string;
  tr: string;
}

export type ContextKind = 'code' | 'ticket' | 'chart' | 'chat' | 'email';

/** A real work artifact shown around an exercise: PR comment, ticket, patient chart, chat, email. */
export interface ContextCardData {
  kind: ContextKind;
  /** Short header, e.g. "Pull request 482" or "Hasta notu". */
  title: string;
  /** Optional secondary header, e.g. "Öncelik: yüksek". */
  meta?: string;
  /** English work text. In `fill` exercises exactly one line contains `___` (the blank). */
  lines: string[];
}

export interface GuideNote {
  en: string;
  tr: string;
  noteTr?: string;
}

interface ExerciseBase {
  /** Globally unique: `${lessonId}-e${n}`. */
  id: string;
}

/** Introduces a phrase; no check. */
export interface IntroExercise extends ExerciseBase {
  type: 'intro';
  phrase: Phrase;
  example?: Phrase;
  noteTr?: string;
}

/** A work situation in Turkish; pick the right English phrase. */
export interface ChoiceExercise extends ExerciseBase {
  type: 'choice';
  promptTr: string;
  context?: ContextCardData;
  options: string[];
  /** Index into `options`. */
  answer: number;
  explainTr: string;
}

/** Build the English sentence from word chips. answers[0] is canonical; its words + distractors are the chips. */
export interface BuildExercise extends ExerciseBase {
  type: 'build';
  promptTr: string;
  answers: string[];
  distractors: string[];
  explainTr?: string;
}

/** Match 4–5 English terms to Turkish meanings. */
export interface MatchExercise extends ExerciseBase {
  type: 'match';
  pairs: Phrase[];
}

/** Fill the blank inside a work artifact. */
export interface FillExercise extends ExerciseBase {
  type: 'fill';
  promptTr: string;
  context: ContextCardData;
  options: string[];
  answer: number;
  explainTr: string;
}

/** TTS reads answers[0]; the learner builds it from chips. */
export interface ListenExercise extends ExerciseBase {
  type: 'listen';
  answers: string[];
  distractors: string[];
  /** Turkish meaning shown after checking. */
  tr: string;
}

/** Free-text reply to a situation; evaluated by BrunoBrain. */
export interface RespondExercise extends ExerciseBase {
  type: 'respond';
  situationTr: string;
  context?: ContextCardData;
  /** Each group lists lowercase alternatives; the answer must contain at least one item of every group. */
  keywordGroups: string[][];
  sampleAnswers: string[];
  explainTr: string;
}

/** Say the phrase aloud (only shown when speech recognition exists and the user consented). */
export interface SpeakExercise extends ExerciseBase {
  type: 'speak';
  phrase: Phrase;
}

export type Exercise =
  | IntroExercise
  | ChoiceExercise
  | BuildExercise
  | MatchExercise
  | FillExercise
  | ListenExercise
  | RespondExercise
  | SpeakExercise;

export type ExerciseType = Exercise['type'];

export interface Lesson {
  /** `${professionId}-u${unit}-l${n}` */
  id: string;
  titleTr: string;
  xp: number;
  exercises: Exercise[];
}

export interface Unit {
  /** `${professionId}-u${n}` */
  id: string;
  index: number;
  titleEn: string;
  titleTr: string;
  guide: GuideNote[];
  lessons: Lesson[];
  scenarioId?: string;
  /** Unit visible on the path but without content yet. */
  comingSoon?: boolean;
}

export interface Course {
  professionId: ProfessionId;
  units: Unit[];
}

export interface ProfessionMeta {
  id: ProfessionId;
  nameTr: string;
  descTr: string;
  brunoTitle: string;
  sampleLine: Phrase;
  /** Medical or legal: scenarios show the language-practice disclaimer. */
  disclaimer: boolean;
}

export interface ScenarioGoal {
  id: string;
  labelTr: string;
  /** RegExp sources, matched case-insensitively against the learner's message. */
  patterns: string[];
  /** Bruno's in-character answer once this goal is met. */
  reply: Phrase;
  /** An English line that satisfies `patterns`; offered by the hint button. */
  hint: string;
}

export interface Scenario {
  /** `${professionId}-${slug}` */
  id: string;
  professionId: ProfessionId;
  titleTr: string;
  descTr: string;
  /** e.g. "Bruno, hastan Mr. Smith rolünde" */
  roleTr: string;
  outfit: OutfitId;
  opening: Phrase;
  goals: ScenarioGoal[];
  closing: Phrase;
  /** In-character lines when no goal matched. */
  fallbacks: Phrase[];
  disclaimer?: boolean;
}

/** A known Turkish-speaker English error, applied with `new RegExp(pattern, flags ?? 'gi')`. */
export interface ErrorRule {
  id: string;
  pattern: string;
  flags?: string;
  /** String replacement; may use $1-style groups. */
  replacement: string;
  reasonTr: string;
  example: { wrong: string; right: string };
}

export interface ChatIntent {
  id: string;
  /** RegExp sources, matched case-insensitively. Turkish or English questions. */
  patterns: string[];
  answerTr: string;
  phrases?: Phrase[];
  professionId?: ProfessionId;
}

export interface EmailChange {
  from: string;
  to: string;
  reasonTr: string;
}

export interface EmailSample {
  id: string;
  professionId: ProfessionId;
  titleTr: string;
  draft: string;
  review: {
    correctedText: string;
    changes: EmailChange[];
    toneTr: string;
  };
}
