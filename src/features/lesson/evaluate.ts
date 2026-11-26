import type { Exercise } from '../../content/types';
import { checkAnswer, normalizeAnswer } from '../../lib/answerCheck';
import { brain, type LearnerContext } from '../../services/ai';
import type { AnswerValue, CheckResult } from './engine';

/** Share of target words the learner said, in any order (speech is noisy). */
function wordOverlap(said: string, target: string): number {
  const want = normalizeAnswer(target).split(' ');
  const got = new Set(normalizeAnswer(said).split(' '));
  return want.filter((w) => got.has(w)).length / Math.max(1, want.length);
}

/** Grade one answer. Local rules for closed exercises; BrunoBrain for free text. */
export async function evaluateAnswer(
  exercise: Exercise,
  answer: AnswerValue,
  context: LearnerContext,
  signal?: AbortSignal,
): Promise<CheckResult> {
  switch (exercise.type) {
    case 'choice':
    case 'fill': {
      const ok = answer.kind === 'index' && answer.index === exercise.answer;
      return {
        verdict: ok ? 'correct' : 'incorrect',
        correctAnswer: exercise.options[exercise.answer],
        explainTr: exercise.explainTr,
      };
    }
    case 'build':
    case 'listen': {
      const text = answer.kind === 'words' ? answer.words.join(' ') : '';
      // Chips cannot hold typos: a one-letter difference is a wrong word, often the lesson's trap.
      const r = checkAnswer(text, exercise.answers, { allowTypos: false });
      return {
        verdict: r.verdict,
        correctAnswer: r.verdict === 'incorrect' ? exercise.answers[0] : r.closest,
        explainTr: exercise.type === 'build' ? exercise.explainTr : undefined,
        feedbackTr: exercise.type === 'listen' ? exercise.tr : undefined,
      };
    }
    case 'respond': {
      const text = answer.kind === 'text' ? answer.text : '';
      const r = await brain.evaluate(
        {
          exerciseId: exercise.id,
          promptTr: exercise.situationTr,
          userAnswer: text,
          keywordGroups: exercise.keywordGroups,
          sampleAnswers: exercise.sampleAnswers,
          context,
        },
        signal,
      );
      return {
        verdict: r.verdict,
        feedbackTr: r.feedbackTr,
        corrections: r.corrections,
        betterVersions: r.betterVersions,
        explainTr: exercise.explainTr,
        correctAnswer: exercise.sampleAnswers[0],
      };
    }
    case 'speak': {
      const text = answer.kind === 'text' ? answer.text : '';
      const r = checkAnswer(text, [exercise.phrase.en]);
      const overlap = wordOverlap(text, exercise.phrase.en);
      const verdict = r.verdict !== 'incorrect' ? r.verdict : overlap >= 0.7 ? 'almost' : 'incorrect';
      return {
        verdict,
        correctAnswer: exercise.phrase.en,
        feedbackTr: text ? `Duyduğum: "${text}"` : undefined,
      };
    }
    case 'intro':
    case 'match':
      return { verdict: 'correct' };
  }
}
