import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import type { Exercise, OutfitId } from '../../content/types';
import { professionMeta } from '../../content/professions';
import { FullScreenLoader } from '../../app/RequireProfile';
import { springs } from '../../design/motion';
import { playSfx } from '../../design/sfx';
import { currentHearts, MAX_HEARTS } from '../../lib/hearts';
import { nextLessonId } from '../../lib/path';
import { useBrunoMood } from '../../mascot/useBrunoMood';
import type { BrunoMood } from '../../mascot/moods';
import type { LearnerContext } from '../../services/ai';
import { contentService, type LessonRef } from '../../services/content/contentService';
import type { RewardResult } from '../../services/progress/progressService';
import { sttSupported } from '../../services/speech/stt';
import { useSession } from '../../stores/session';
import { AchievementScreen, LessonComplete, StreakScreen } from './CompletionScreens';
import { buildQueue, canCheck, correctAnswerOf, engineReducer, initialEngineState, progressOf } from './engine';
import { evaluateAnswer } from './evaluate';
import { createInputGate } from './inputGate';
import { enterIntent, enterTargetOf, isDialogOpen } from './keys';
import { ExitDialog, FeedbackSheet, LessonFooter, LessonTopBar, OutOfHearts } from './LessonChrome';
import {
  BuildView,
  ChoiceView,
  FillView,
  IntroView,
  ListenView,
  MatchView,
  RespondView,
  SpeakView,
} from './exercises/ExerciseViews';
import type { ExerciseViewProps } from './exercises/types';

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const snapshot = useSession((s) => s.snapshot);
  const [lessonRef, setLessonRef] = useState<LessonRef | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    setLessonRef(undefined);
    void contentService.findLesson(lessonId).then((r) => alive && setLessonRef(r));
    return () => {
      alive = false;
    };
  }, [lessonId]);

  if (lessonRef === undefined) return <FullScreenLoader text="Ders hazırlanıyor…" />;
  if (!lessonRef) return <Navigate to="/ogren" replace />;

  const completed = snapshot?.byProfession[lessonRef.course.professionId]?.completedLessons ?? [];
  const open = completed.includes(lessonId) || nextLessonId(lessonRef.course, completed) === lessonId;
  if (!open) return <Navigate to="/ogren" replace />;

  return <LessonRunner key={lessonId} lessonRef={lessonRef} />;
}

function ExerciseSwitch(props: ExerciseViewProps<Exercise>) {
  const { exercise } = props;
  switch (exercise.type) {
    case 'intro':
      return <IntroView {...props} exercise={exercise} />;
    case 'choice':
      return <ChoiceView {...props} exercise={exercise} />;
    case 'fill':
      return <FillView {...props} exercise={exercise} />;
    case 'build':
      return <BuildView {...props} exercise={exercise} />;
    case 'listen':
      return <ListenView {...props} exercise={exercise} />;
    case 'match':
      return <MatchView {...props} exercise={exercise} />;
    case 'respond':
      return <RespondView {...props} exercise={exercise} />;
    case 'speak':
      return <SpeakView {...props} exercise={exercise} />;
  }
}

type Phase = 'play' | 'complete' | 'streak' | 'achievement';

function LessonRunner({ lessonRef }: { lessonRef: LessonRef }) {
  const { course, lesson } = lessonRef;
  const navigate = useNavigate();
  const profile = useSession((s) => s.profile)!;
  const settings = useSession((s) => s.settings);
  const snapshot = useSession((s) => s.snapshot);
  const loseHeart = useSession((s) => s.loseHeart);
  const refillHearts = useSession((s) => s.refillHearts);
  const submitLesson = useSession((s) => s.submitLesson);

  const [state, dispatch] = useReducer(engineReducer, undefined, () =>
    initialEngineState(buildQueue(lesson, { stt: sttSupported() && settings.micConsent !== 'denied' })),
  );
  const bruno = useBrunoMood('wave');
  const [phase, setPhase] = useState<Phase>('play');
  const [reward, setReward] = useState<RewardResult | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const [noHearts, setNoHearts] = useState(false);
  const [hint, setHint] = useState(false);
  const started = useRef(Date.now());
  const finishedAt = useRef(0);
  const submitting = useRef(false);
  const praise = useRef(0);
  const evalAbort = useRef<AbortController | null>(null);
  const [gate] = useState(() => createInputGate());

  const outfit: OutfitId = course.professionId;
  const item = state.queue[state.index];
  const itemKey = item?.key ?? '';
  const hearts = snapshot ? currentHearts(snapshot.stats.hearts, Date.now()).hearts : MAX_HEARTS;
  const ctx: LearnerContext = useMemo(
    () => ({ professionId: course.professionId, level: profile.level, goals: profile.goals, name: profile.name }),
    [course.professionId, profile.level, profile.goals, profile.name],
  );

  useEffect(() => () => evalAbort.current?.abort(), []);

  // Bound to the exercise on screen: a late call from a view that is leaving is dropped by the engine.
  const onAnswer = useCallback(
    (answer: Parameters<ExerciseViewProps['onAnswer']>[0]) => dispatch({ type: 'answer', key: itemKey, answer }),
    [itemKey],
  );
  const onAdvance = useCallback(
    (mistakes?: number) => {
      gate.hold();
      dispatch({ type: 'advance', key: itemKey, mistakes });
    },
    [itemKey, gate],
  );
  const onBrunoMood = useCallback((mood: BrunoMood, hold?: boolean) => bruno.play(mood, { hold }), [bruno]);

  const advanceIntro = useCallback(() => {
    if (item?.exercise.type !== 'intro' || state.status !== 'answering' || !gate.tryPass()) return;
    dispatch({ type: 'advance', key: item.key });
  }, [item, state.status, gate]);

  const check = useCallback(async () => {
    if (!item || state.status !== 'answering') return;
    if (!canCheck(state)) {
      setHint(true);
      window.setTimeout(() => setHint(false), 1600);
      return;
    }
    if (!gate.tryPass()) return;
    dispatch({ type: 'checkStart' });
    const thinking = item.exercise.type === 'respond';
    if (thinking) bruno.play('thinking', { hold: true });
    const controller = new AbortController();
    evalAbort.current = controller;
    const result = await evaluateAnswer(item.exercise, state.answer!, ctx, controller.signal);
    if (controller.signal.aborted) return;
    dispatch({ type: 'checkResult', result });
    if (result.verdict === 'incorrect') {
      playSfx('bad');
      bruno.play('oops');
      void loseHeart();
    } else {
      playSfx('ok');
      praise.current += 1;
      bruno.play(state.combo + 1 >= 3 ? 'surprised' : 'happy');
    }
  }, [item, state, ctx, bruno, loseHeart, gate]);

  const skip = useCallback(() => {
    if (state.status !== 'answering' || !gate.tryPass()) return;
    dispatch({ type: 'skip' });
    bruno.play('idle');
  }, [state.status, bruno, gate]);

  const cont = useCallback(() => {
    if (state.status !== 'feedback') return;
    if (hearts <= 0) {
      setNoHearts(true);
      return;
    }
    if (!gate.tryPass()) return;
    dispatch({ type: 'continue' });
  }, [state.status, hearts, gate]);

  // Keyboard: Enter checks / continues, Esc opens the exit dialog (spec §9.4).
  useEffect(() => {
    if (phase !== 'play') return;
    const onKey = (e: KeyboardEvent) => {
      const dialogOpen = exitOpen || noHearts || isDialogOpen();
      if (e.key === 'Escape') {
        if (!dialogOpen) setExitOpen(true);
        return;
      }
      if (e.key !== 'Enter') return;
      const intent = enterIntent({
        status: state.status,
        type: item?.exercise.type,
        target: enterTargetOf(e.target),
        shiftKey: e.shiftKey,
        repeat: e.repeat,
        dialogOpen,
      });
      if (intent === 'native') return;
      e.preventDefault();
      if (intent === 'check') void check();
      else if (intent === 'continue') cont();
      else if (intent === 'advance') advanceIntro();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, exitOpen, noHearts, state.status, item, cont, check, advanceIntro]);

  // Lesson finished: submit once, then celebrate.
  useEffect(() => {
    if (state.status !== 'done' || submitting.current) return;
    submitting.current = true;
    finishedAt.current = Date.now();
    void submitLesson({
      professionId: course.professionId,
      lessonId: lesson.id,
      baseXp: lesson.xp,
      mistakes: state.mistakes,
      maxCombo: state.maxCombo,
      correct: state.correctCount,
      total: state.total,
      durationMs: finishedAt.current - started.current,
    }).then((r) => {
      setReward(r);
      setPhase('complete');
      playSfx('win');
    });
  }, [state, course.professionId, lesson.id, lesson.xp, submitLesson]);

  const finish = () => navigate('/ogren', { replace: true, state: { completedLessonId: lesson.id } });
  const hasAchievements = Boolean(reward && (reward.levelAfter > reward.levelBefore || reward.newBadges.length > 0));
  const professionNameTr = professionMeta(course.professionId).nameTr;

  if (phase === 'complete' && reward) {
    const accuracy = Math.round((100 * state.total) / Math.max(1, state.total + state.mistakes));
    return (
      <LessonComplete
        reward={reward}
        accuracy={accuracy}
        durationMs={finishedAt.current - started.current}
        outfit={outfit}
        onContinue={() =>
          reward.firstToday && reward.streakIncreased
            ? setPhase('streak')
            : hasAchievements
              ? setPhase('achievement')
              : finish()
        }
      />
    );
  }
  if (phase === 'streak' && reward) {
    return <StreakScreen reward={reward} onContinue={() => (hasAchievements ? setPhase('achievement') : finish())} />;
  }
  if (phase === 'achievement' && reward) {
    return <AchievementScreen reward={reward} professionNameTr={professionNameTr} outfit={outfit} onContinue={finish} />;
  }
  if (!item || state.status === 'done') return <FullScreenLoader text="Sonuçların hesaplanıyor…" />;

  const type = item.exercise.type;
  const footerMode = type === 'intro' ? 'continue' : type === 'match' ? 'none' : type === 'speak' ? 'checkOnly' : 'check';
  const listenText =
    state.result && (type === 'build' || type === 'listen' || type === 'speak' || type === 'respond')
      ? (state.result.correctAnswer ?? correctAnswerOf(item.exercise))
      : undefined;

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <LessonTopBar progress={progressOf(state)} combo={state.combo} hearts={hearts} onExit={() => setExitOpen(true)} />
      <main className="mx-auto w-full max-w-[720px] flex-1 overflow-x-hidden px-4 pb-48 pt-7 sm:px-6 sm:pt-10" aria-live="off">
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={item.key}
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -48 }}
            transition={springs.soft}
          >
            <ExerciseSwitch
              exercise={item.exercise}
              locked={state.status !== 'answering'}
              result={state.result}
              onAnswer={onAnswer}
              onAdvance={onAdvance}
              outfit={outfit}
              bruno={{ mood: bruno.mood, nonce: bruno.nonce }}
              onBrunoMood={onBrunoMood}
              seed={item.key}
            />
          </motion.section>
        </AnimatePresence>
      </main>

      <LessonFooter
        mode={footerMode}
        ready={canCheck(state)}
        checking={state.status === 'checking'}
        hint={hint}
        onSkip={skip}
        onCheck={() => void check()}
        onContinue={advanceIntro}
      />
      <FeedbackSheet
        result={state.status === 'feedback' ? state.result : null}
        praiseIndex={praise.current}
        outfit={outfit}
        bruno={{ mood: bruno.mood, nonce: bruno.nonce }}
        listenText={listenText}
        onContinue={cont}
      />
      <ExitDialog open={exitOpen} onStay={() => setExitOpen(false)} onLeave={() => navigate('/ogren')} />
      <OutOfHearts
        open={noHearts}
        honey={snapshot?.stats.honey ?? 0}
        onRefill={async () => {
          if (await refillHearts()) {
            setNoHearts(false);
            dispatch({ type: 'continue' });
          }
        }}
        onLeave={() => navigate('/ogren')}
      />
    </div>
  );
}
