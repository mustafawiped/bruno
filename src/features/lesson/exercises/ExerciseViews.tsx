import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { MicrophoneIcon } from '@phosphor-icons/react';
import type {
  BuildExercise,
  ChoiceExercise,
  FillExercise,
  IntroExercise,
  ListenExercise,
  MatchExercise,
  RespondExercise,
  SpeakExercise,
} from '../../../content/types';
import { BrunoBubble } from '../../../components/BrunoBubble';
import { ContextCard } from '../../../components/ContextCard';
import { ListenButton } from '../../../components/ListenButton';
import { MicConsent } from '../../../components/MicConsent';
import { springs } from '../../../design/motion';
import { playSfx } from '../../../design/sfx';
import { cx } from '../../../lib/cx';
import { hashString, mulberry32, shuffle } from '../../../lib/random';
import { tts } from '../../../services/speech/tts';
import { useRecorder } from '../../../services/speech/useRecorder';
import { useTtsStatus } from '../../../services/speech/useTtsStatus';
import { useSession } from '../../../stores/session';
import { chipsFor } from '../engine';
import { exerciseKeyAllowed, isDialogOpen, isTypingTarget } from '../keys';
import { WordBank } from '../WordBank';
import type { ExerciseViewProps } from './types';

const Title = ({ children }: { children: string }) => (
  <h2 className="font-display text-[24px] font-extrabold leading-tight sm:text-[28px]">{children}</h2>
);

/** Number keys 1–n pick an option while the exercise is open (paused behind dialogs). */
function useNumberKeys(count: number, enabled: boolean, pick: (pos: number) => void) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const modifier = e.metaKey || e.ctrlKey || e.altKey;
      if (e.repeat || !exerciseKeyAllowed({ dialogOpen: isDialogOpen(), typing: isTypingTarget(e.target), modifier })) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= count) {
        e.preventDefault();
        pick(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count, enabled, pick]);
}

/** Reads the text once an English voice is known to exist (Chrome loads voices late). */
function useAutoplay(text: string) {
  const sound = useSession((s) => s.settings.sound);
  const ready = useTtsStatus() === 'ready';
  useEffect(() => {
    if (!sound || !ready) return;
    const t = window.setTimeout(() => void tts.speak(text), 350);
    return () => {
      window.clearTimeout(t);
      tts.cancel();
    };
  }, [text, sound, ready]);
}

/* ---------- intro ---------- */

export function IntroView({ exercise, outfit, bruno }: ExerciseViewProps<IntroExercise>) {
  useAutoplay(exercise.phrase.en);
  return (
    <div>
      <Title>Yeni kalıp</Title>
      <BrunoBubble className="mt-5" mood={bruno.mood} nonce={bruno.nonce} outfit={outfit} brunoWidth={112}>
        <div className="flex items-start gap-3">
          <div className="min-w-0">
            <p lang="en" className="text-[22px] font-semibold leading-snug sm:text-[24px]">
              {exercise.phrase.en}
            </p>
            <p className="mt-1 text-sis-700">{exercise.phrase.tr}</p>
          </div>
          <ListenButton text={exercise.phrase.en} />
        </div>
      </BrunoBubble>
      {exercise.example && (
        <div className="card-lip mt-6 p-4">
          <p className="font-display text-sm font-bold text-sis-500">Örnek</p>
          <p lang="en" className="mt-1 text-lg font-semibold">
            {exercise.example.en}
          </p>
          <p className="text-sis-700">{exercise.example.tr}</p>
        </div>
      )}
      {exercise.noteTr && (
        <p className="mt-4 rounded-2xl bg-bal-50 p-4 text-bal-900">
          <span className="font-display font-bold">Bruno'nun notu: </span>
          {exercise.noteTr}
        </p>
      )}
    </div>
  );
}

/* ---------- choice ---------- */

export function ChoiceView({ exercise, locked, result, onAnswer, seed }: ExerciseViewProps<ChoiceExercise>) {
  const order = useMemo(
    () => shuffle(exercise.options.map((_, i) => i), mulberry32(hashString(seed))),
    [exercise.options, seed],
  );
  const [selected, setSelected] = useState<number | null>(null);
  const pick = useCallback(
    (pos: number) => {
      if (locked) return;
      const option = order[pos];
      setSelected(option);
      playSfx('tap');
      onAnswer({ kind: 'index', index: option });
    },
    [locked, order, onAnswer],
  );
  useNumberKeys(order.length, !locked, pick);

  return (
    <div>
      <Title>Doğru ifadeyi seç</Title>
      <p className="mt-2 text-lg text-sis-700">{exercise.promptTr}</p>
      {exercise.context && <ContextCard data={exercise.context} className="mt-4" />}
      <div className="mt-5 grid gap-2.5" role="radiogroup" aria-label="Seçenekler">
        {order.map((option, pos) => {
          const state =
            locked && result
              ? option === exercise.answer
                ? 'right'
                : option === selected && result.verdict === 'incorrect'
                  ? 'wrong'
                  : undefined
              : option === selected
                ? 'selected'
                : undefined;
          return (
            <motion.button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === selected}
              className={cx('choice3d', state === 'wrong' && 'shake')}
              data-motion=""
              data-state={state}
              data-enter="check"
              onClick={() => pick(pos)}
              whileTap={{ scale: locked ? 1 : 0.98 }}
              transition={springs.snappy}
            >
              <span className="key">{pos + 1}</span>
              <span lang="en">{exercise.options[option]}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- fill ---------- */

export function FillView({ exercise, locked, result, onAnswer, seed }: ExerciseViewProps<FillExercise>) {
  const order = useMemo(
    () => shuffle(exercise.options.map((_, i) => i), mulberry32(hashString(seed))),
    [exercise.options, seed],
  );
  const [selected, setSelected] = useState<number | null>(null);
  const pick = useCallback(
    (pos: number) => {
      if (locked) return;
      const option = order[pos];
      const next = option === selected ? null : option;
      setSelected(next);
      playSfx('pop');
      onAnswer(next === null ? null : { kind: 'index', index: next });
    },
    [locked, order, selected, onAnswer],
  );
  useNumberKeys(order.length, !locked, pick);

  const wrong = locked && result?.verdict === 'incorrect';
  return (
    <div>
      <Title>Boşluğu doldur</Title>
      <p className="mt-2 text-lg text-sis-700">{exercise.promptTr}</p>
      <ContextCard
        data={exercise.context}
        className={cx('mt-4', wrong && 'shake')}
        fill={selected === null ? undefined : exercise.options[selected]}
        fillState={locked ? (wrong ? 'wrong' : 'right') : 'idle'}
      />
      <div className="mt-6 flex flex-wrap justify-center gap-2" lang="en">
        {order.map((option, pos) => (
          <button
            key={option}
            type="button"
            onClick={() => pick(pos)}
            aria-pressed={option === selected}
            data-enter="check"
            className={cx('chip3d', option === selected && '!border-turkuaz-500 !bg-turkuaz-50 !shadow-[0_2px_0_var(--color-turkuaz-500)]')}
          >
            {exercise.options[option]}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- build ---------- */

export function BuildView({ exercise, locked, result, onAnswer, outfit, bruno, seed }: ExerciseViewProps<BuildExercise>) {
  const tokens = useMemo(
    () => shuffle(chipsFor(exercise.answers, exercise.distractors), mulberry32(hashString(seed))),
    [exercise, seed],
  );
  const [placed, setPlaced] = useState<number[]>([]);
  const update = useCallback(
    (next: number[]) => {
      setPlaced(next);
      onAnswer(next.length ? { kind: 'words', words: next.map((i) => tokens[i]) } : null);
    },
    [tokens, onAnswer],
  );
  const wrong = locked && result?.verdict === 'incorrect';
  return (
    <div>
      <Title>Bu cümleyi İngilizce kur</Title>
      <BrunoBubble className="mt-4" mood={bruno.mood} nonce={bruno.nonce} outfit={outfit}>
        <p className="text-lg font-semibold leading-snug">{exercise.promptTr}</p>
      </BrunoBubble>
      <div className={cx('mt-2', wrong && 'shake')}>
        <WordBank tokens={tokens} placed={placed} onChange={update} locked={locked} state={locked ? (wrong ? 'wrong' : 'right') : undefined} />
      </div>
    </div>
  );
}

/* ---------- listen ---------- */

export function ListenView({ exercise, locked, result, onAnswer, seed }: ExerciseViewProps<ListenExercise>) {
  const sentence = exercise.answers[0];
  // Without an English voice the learner reads the sentence instead of hearing it.
  const canSpeak = useTtsStatus() !== 'unavailable';
  const [reveal, setReveal] = useState(!canSpeak);
  if (!canSpeak && !reveal) setReveal(true);
  useAutoplay(sentence);
  const tokens = useMemo(
    () => shuffle(chipsFor(exercise.answers, exercise.distractors), mulberry32(hashString(seed))),
    [exercise, seed],
  );
  const [placed, setPlaced] = useState<number[]>([]);
  const update = useCallback(
    (next: number[]) => {
      setPlaced(next);
      onAnswer(next.length ? { kind: 'words', words: next.map((i) => tokens[i]) } : null);
    },
    [tokens, onAnswer],
  );
  const wrong = locked && result?.verdict === 'incorrect';
  return (
    <div>
      <Title>Duyduğunu kur</Title>
      <div className="mt-5 flex items-center gap-3">
        <ListenButton text={sentence} size="lg" label="Cümleyi dinle" />
        <ListenButton text={sentence} slow label="Yavaş dinle" />
        {reveal ? (
          <p lang="en" className="ml-1 text-lg font-semibold text-sis-700">
            {canSpeak ? sentence : `Bu cihazda İngilizce sesli okuma yok. Cümleyi okuyarak kur: ${sentence}`}
          </p>
        ) : (
          <button type="button" onClick={() => setReveal(true)} className="ml-1 min-h-11 text-left text-sm font-bold text-turkuaz-700 underline underline-offset-4">
            Şu an dinleyemiyorum
          </button>
        )}
      </div>
      <div className={cx('mt-6', wrong && 'shake')}>
        <WordBank tokens={tokens} placed={placed} onChange={update} locked={locked} state={locked ? (wrong ? 'wrong' : 'right') : undefined} />
      </div>
    </div>
  );
}

/* ---------- match ---------- */

export function MatchView({ exercise, onAdvance, seed }: ExerciseViewProps<MatchExercise>) {
  const pairs = exercise.pairs;
  const left = useMemo(() => shuffle(pairs.map((_, i) => i), mulberry32(hashString(`${seed}-l`))), [pairs, seed]);
  const right = useMemo(() => shuffle(pairs.map((_, i) => i), mulberry32(hashString(`${seed}-r`))), [pairs, seed]);
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [wrong, setWrong] = useState<[number, number] | null>(null);
  const mistakes = useRef(0);
  const advanced = useRef(false);

  useEffect(() => {
    if (selL === null || selR === null) return;
    if (selL === selR) {
      playSfx('ok');
      setDone((d) => [...d, selL]);
      setSelL(null);
      setSelR(null);
      return;
    }
    playSfx('bad');
    mistakes.current += 1;
    setWrong([selL, selR]);
    const t = window.setTimeout(() => {
      setWrong(null);
      setSelL(null);
      setSelR(null);
    }, 550);
    return () => window.clearTimeout(t);
  }, [selL, selR]);

  useEffect(() => {
    if (done.length !== pairs.length || advanced.current) return;
    advanced.current = true;
    const t = window.setTimeout(() => onAdvance(mistakes.current), 650);
    return () => window.clearTimeout(t);
  }, [done, pairs.length, onAdvance]);

  const cell = (side: 'l' | 'r', i: number) => {
    const matched = done.includes(i);
    const selected = side === 'l' ? selL === i : selR === i;
    const isWrong = wrong !== null && (side === 'l' ? wrong[0] === i : wrong[1] === i);
    const state = matched ? 'right' : isWrong ? 'wrong' : selected ? 'selected' : undefined;
    return (
      <motion.button
        key={`${side}-${i}`}
        type="button"
        disabled={matched}
        onClick={() => {
          if (matched || wrong) return;
          playSfx('tap');
          if (side === 'l') setSelL(selL === i ? null : i);
          else setSelR(selR === i ? null : i);
        }}
        lang={side === 'l' ? 'en' : 'tr'}
        className={cx('choice3d !min-h-[60px] justify-center !text-center !text-[16px]', isWrong && 'shake')}
        data-motion=""
        data-state={state}
        animate={{ opacity: matched ? 0.45 : 1, scale: matched ? 0.96 : 1 }}
        transition={springs.bouncy}
      >
        {side === 'l' ? pairs[i].en : pairs[i].tr}
      </motion.button>
    );
  };

  return (
    <div>
      <Title>Eşleştir</Title>
      <p className="mt-2 text-lg text-sis-700">İngilizce terimi Türkçe karşılığıyla eşleştir.</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="grid gap-2.5">{left.map((i) => cell('l', i))}</div>
        <div className="grid gap-2.5">{right.map((i) => cell('r', i))}</div>
      </div>
    </div>
  );
}

/* ---------- respond ---------- */

export function RespondView({ exercise, locked, onAnswer, outfit, bruno }: ExerciseViewProps<RespondExercise>) {
  const [text, setText] = useState('');
  const id = useId();
  return (
    <div>
      <Title>Ne cevap verirsin?</Title>
      <BrunoBubble className="mt-4" mood={bruno.mood} nonce={bruno.nonce} outfit={outfit}>
        <p className="text-lg font-semibold leading-snug">{exercise.situationTr}</p>
      </BrunoBubble>
      {exercise.context && <ContextCard data={exercise.context} className="mt-2" />}
      <label htmlFor={id} className="sr-only">
        Cevabın
      </label>
      <textarea
        id={id}
        lang="en"
        rows={3}
        value={text}
        disabled={locked}
        onChange={(e) => {
          setText(e.target.value);
          onAnswer(e.target.value.trim().length >= 2 ? { kind: 'text', text: e.target.value } : null);
        }}
        placeholder="Cevabını İngilizce yaz"
        data-enter="check"
        className="mt-4 w-full resize-none rounded-2xl border-2 border-sis-200 bg-white p-4 text-lg leading-snug shadow-[0_2px_0_var(--color-sis-200)] outline-none transition-colors placeholder:text-sis-500 focus:border-turkuaz-500 disabled:bg-sis-50"
        autoComplete="off"
        spellCheck={false}
      />
      <p className="mt-2 text-sm text-sis-700">Bruno'nun değerlendirmesi: işe yarayan ifadeleri ve küçük hataları gösterir.</p>
    </div>
  );
}

/* ---------- speak ---------- */

export function SpeakView({ exercise, locked, onAnswer, onAdvance, outfit, bruno, onBrunoMood }: ExerciseViewProps<SpeakExercise>) {
  const consent = useSession((s) => s.settings.micConsent);
  const [askConsent, setAskConsent] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [error, setError] = useState('');
  const recorder = useRecorder();

  // Checking ends the attempt: stop the microphone instead of streaming until silence.
  useEffect(() => {
    if (locked) recorder.cancel();
  }, [locked, recorder]);

  const record = async () => {
    setError('');
    setListening(true);
    onBrunoMood('listening', true);
    const r = await recorder.record();
    setListening(false);
    if (!r) return; // Cancelled: the learner moved on, checked or left.
    onBrunoMood('idle');
    if ('transcript' in r && r.transcript.trim()) {
      setHeard(r.transcript);
      onAnswer({ kind: 'text', text: r.transcript });
      return;
    }
    const err = 'error' in r ? r.error : 'no-speech';
    setError(
      err === 'denied'
        ? 'Mikrofon izni verilmedi. Tarayıcı ayarlarından izin verebilir ya da bu adımı geçebilirsin.'
        : 'Seni duyamadım. Mikrofona biraz daha yakın konuşup tekrar dene.',
    );
  };

  const start = () => {
    if (locked || listening) return;
    if (consent === 'unknown') return setAskConsent(true);
    if (consent === 'denied') return onAdvance(0);
    void record();
  };

  return (
    <div>
      <Title>Sesli söyle</Title>
      <BrunoBubble className="mt-4" mood={bruno.mood} nonce={bruno.nonce} outfit={outfit}>
        <div className="flex items-start gap-3">
          <div>
            <p lang="en" className="text-[22px] font-semibold leading-snug">
              {exercise.phrase.en}
            </p>
            <p className="mt-1 text-sis-700">{exercise.phrase.tr}</p>
          </div>
          <ListenButton text={exercise.phrase.en} />
        </div>
      </BrunoBubble>
      <div className="mt-6 flex flex-col items-center gap-3 text-center">
        <button
          type="button"
          onClick={start}
          aria-label={listening ? 'Dinleniyor' : 'Konuşmaya başla'}
          className={cx('btn3d !h-24 !w-24 !rounded-full !p-0', listening && 'animate-pulse')}
          data-variant={listening ? 'reward' : 'primary'}
        >
          <MicrophoneIcon size={40} weight="fill" />
        </button>
        <p className="min-h-6 font-semibold text-sis-700" aria-live="polite">
          {listening ? 'Dinliyorum…' : heard ? `Duyduğum: "${heard}"` : 'Mikrofona dokun ve cümleyi söyle.'}
        </p>
        {error && (
          <p role="alert" className="max-w-sm text-sm font-semibold text-mercan-700">
            {error}
          </p>
        )}
        {!locked && (
          <button
            type="button"
            onClick={() => {
              recorder.cancel();
              onBrunoMood('idle');
              onAdvance(0);
            }}
            className="min-h-11 text-sm font-bold text-turkuaz-700 underline underline-offset-4"
          >
            Şu an konuşamıyorum
          </button>
        )}
      </div>
      <MicConsent
        open={askConsent}
        onDone={(granted) => {
          setAskConsent(false);
          if (granted) void record();
          else onAdvance(0);
        }}
      />
    </div>
  );
}
