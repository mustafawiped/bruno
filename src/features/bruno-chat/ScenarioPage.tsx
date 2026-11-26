import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeftIcon, LightbulbIcon } from '@phosphor-icons/react';
import { professionMeta } from '../../content/professions';
import type { Scenario } from '../../content/types';
import { Button3D } from '../../components/Button3D';
import { fireConfetti } from '../../components/confetti';
import { CheckIcon, HoneyDrop } from '../../components/icons';
import { ListenButton } from '../../components/ListenButton';
import { springs } from '../../design/motion';
import { playSfx } from '../../design/sfx';
import { cx } from '../../lib/cx';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import { useBrunoMood } from '../../mascot/useBrunoMood';
import { brain, type ChatMessage, type DebriefResult, type LearnerContext } from '../../services/ai';
import { contentService } from '../../services/content/contentService';
import type { RewardResult } from '../../services/progress/progressService';
import { useSession } from '../../stores/session';
import { ChatInput } from './ChatInput';

export function ScenarioPage() {
  const { scenarioId = '' } = useParams();
  const [round, setRound] = useState(0);
  const scenario = contentService.getScenario(scenarioId);
  if (!scenario) return <Navigate to="/bruno" replace />;
  return <ScenarioRunner key={`${scenario.id}-${round}`} scenario={scenario} onReplay={() => setRound((r) => r + 1)} />;
}

const newId = () => globalThis.crypto?.randomUUID?.() ?? String(Math.random());

function ScenarioRunner({ scenario, onReplay }: { scenario: Scenario; onReplay: () => void }) {
  const profile = useSession((s) => s.profile)!;
  const submitScenario = useSession((s) => s.submitScenario);
  const ctx: LearnerContext = useMemo(
    () => ({ professionId: scenario.professionId, level: profile.level, goals: profile.goals, name: profile.name }),
    [scenario.professionId, profile],
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'opening', role: 'bruno', text: scenario.opening.en, translationTr: scenario.opening.tr },
  ]);
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [goalsDone, setGoalsDone] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [hints, setHints] = useState(0);
  const [hint, setHint] = useState('');
  const [showTr, setShowTr] = useState<Record<string, boolean>>({});
  const [debrief, setDebrief] = useState<DebriefResult | null>(null);
  const [reward, setReward] = useState<RewardResult | null>(null);
  const [error, setError] = useState('');
  const bruno = useBrunoMood('wave');
  const abort = useRef<AbortController | null>(null);
  const listEnd = useRef<HTMLDivElement>(null);
  const brunoBox = useRef<HTMLDivElement>(null);
  const disclaimer = scenario.disclaimer || professionMeta(scenario.professionId).disclaimer;

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    listEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, streaming, debrief, finished]);

  useEffect(() => {
    if (busy || finished) return;
    if (draft.trim()) bruno.play('listening', { hold: true });
    else if (bruno.mood === 'listening') bruno.play('idle');
  }, [draft]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async () => {
    const text = draft.trim();
    if (!text || busy || finished) return;
    const history = messages;
    const userMsg: ChatMessage = { id: newId(), role: 'user', text };
    setMessages((m) => [...m, userMsg]);
    setDraft('');
    setHint('');
    setError('');
    setBusy(true);
    const controller = new AbortController();
    abort.current = controller;
    try {
      for await (const ev of brain.roleplayTurn(scenario.id, history, text, ctx, controller.signal)) {
        if (ev.type === 'mood') bruno.play(ev.mood, { hold: ev.mood === 'thinking' || ev.mood === 'talking' });
        else if (ev.type === 'token') setStreaming((s) => (s ?? '') + ev.text);
        else if (ev.type === 'goal') {
          setGoalsDone((g) => (g.includes(ev.goalId) ? g : [...g, ev.goalId]));
          playSfx('ok');
        } else if (ev.type === 'done') {
          setStreaming(null);
          setMessages((m) => [...m, ev.message]);
          if (ev.finished) setFinished(true);
        } else if (ev.type === 'error') setError(ev.messageTr);
      }
    } catch {
      setError('Bruno şu an yanıt veremedi. Mesajını tekrar gönder.');
      setStreaming(null);
    } finally {
      setBusy(false);
    }
  };

  const askHint = async () => {
    if (busy || finished) return;
    const h = await brain.hint(scenario.id, messages, ctx);
    setHints((n) => n + 1);
    setHint(h);
  };

  const finish = async () => {
    setBusy(true);
    const d = await brain.debrief(scenario.id, messages, ctx, hints);
    const r = await submitScenario({ professionId: scenario.professionId, scenarioId: scenario.id, score: d.score, hintsUsed: hints });
    setDebrief(d);
    setReward(r);
    setBusy(false);
    bruno.play(d.mood, { hold: d.mood === 'celebrate' });
    playSfx('win');
    if (d.score >= 4) fireConfetti(brunoBox.current);
  };

  const total = scenario.goals.length;

  return (
    <div className="flex min-h-dvh flex-col bg-ink text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-ink">
        <div className="mx-auto flex w-full max-w-[760px] items-center gap-3 px-3 py-3 sm:px-6">
          <Link to="/bruno" aria-label="Bruno'ya dön" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sis-300 hover:bg-white/10">
            <ArrowLeftIcon size={24} weight="bold" />
          </Link>
          <h1 className="min-w-0 flex-1 truncate font-display text-lg font-extrabold">{scenario.titleTr}</h1>
          <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 font-display text-sm font-bold" aria-label={`${goalsDone.length} hedef tamam, toplam ${total}`}>
            Hedef {goalsDone.length}/{total}
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[760px] flex-1 px-4 pb-44 pt-4 sm:px-6">
        <div className="flex items-start gap-4">
          <div ref={brunoBox} className="w-24 shrink-0 sm:w-32">
            <BrunoMascot mood={bruno.mood} nonce={bruno.nonce} outfit={scenario.outfit} />
          </div>
          <div className="min-w-0 pt-2">
            <p className="font-display font-bold text-turkuaz-300">{scenario.roleTr}</p>
            <ul className="mt-2 grid gap-1.5" aria-label="Senaryo hedefleri">
              {scenario.goals.map((g) => {
                const ok = goalsDone.includes(g.id);
                return (
                  <li key={g.id} className={cx('flex items-center gap-2 text-[15px]', ok ? 'text-white' : 'text-sis-300')}>
                    <motion.span
                      animate={{ scale: ok ? [1, 1.3, 1] : 1 }}
                      transition={springs.bouncy}
                      className={cx('grid h-5 w-5 shrink-0 place-items-center rounded-full border-2', ok ? 'border-turkuaz-500 bg-turkuaz-500' : 'border-white/30')}
                    >
                      {ok && <CheckIcon size={13} color="#0E2F35" />}
                    </motion.span>
                    {g.labelTr}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        {disclaimer && <p className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-sm text-sis-300">Bu bir dil pratiği senaryosudur; tıbbi ya da hukuki tavsiye değildir.</p>}

        <ul className="mt-5 flex flex-col gap-3" aria-live="polite">
          {messages.map((m) => (
            <motion.li
              key={m.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={springs.snappy}
              className={cx('max-w-[88%]', m.role === 'user' && 'ml-auto')}
            >
              <div
                lang="en"
                className={cx(
                  'rounded-2xl px-4 py-2.5 text-[17px] leading-snug',
                  m.role === 'bruno' ? 'rounded-bl-md bg-white/10' : 'rounded-br-md bg-turkuaz-500 font-semibold text-ink',
                )}
              >
                {m.text}
                {m.role === 'bruno' && showTr[m.id] && m.translationTr && (
                  <span lang="tr" className="mt-1 block text-[15px] text-sis-300">
                    {m.translationTr}
                  </span>
                )}
              </div>
              {m.role === 'bruno' && (
                <div className="mt-1 flex items-center gap-1">
                  {m.translationTr && (
                    <button
                      type="button"
                      onClick={() => setShowTr((s) => ({ ...s, [m.id]: !s[m.id] }))}
                      className="min-h-9 rounded-lg px-2 text-sm font-bold text-turkuaz-300 hover:bg-white/5"
                      aria-pressed={Boolean(showTr[m.id])}
                    >
                      {showTr[m.id] ? 'Türkçesini gizle' : 'Türkçesi'}
                    </button>
                  )}
                  <ListenButton text={m.text} className="!h-9 !min-h-9 !w-9 !rounded-lg" label="Dinle" />
                </div>
              )}
            </motion.li>
          ))}
          {streaming !== null && (
            <li className="max-w-[88%]">
              <div lang="en" className="rounded-2xl rounded-bl-md bg-white/10 px-4 py-2.5 text-[17px] leading-snug">
                {streaming || '…'}
              </div>
            </li>
          )}
          {busy && streaming === null && !debrief && (
            <li className="w-fit rounded-2xl rounded-bl-md bg-white/10 px-4 py-3" aria-label="Bruno düşünüyor">
              <span className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-2 w-2 rounded-full bg-sis-300"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </span>
            </li>
          )}
        </ul>

        {error && (
          <p role="alert" className="mt-3 text-sm font-semibold text-mercan-300">
            {error}
          </p>
        )}

        <AnimatePresence>
          {finished && !debrief && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={springs.bouncy} className="mt-6 rounded-[24px] bg-white/10 p-5 text-center">
              <p className="font-display text-xl font-extrabold">Tüm hedefleri tamamladın</p>
              <p className="mt-1 text-sis-300">Bruno konuşmanı değerlendirsin.</p>
              <Button3D className="mt-4" variant="reward" onClick={() => void finish()} disabled={busy}>
                Değerlendirmeyi gör
              </Button3D>
            </motion.div>
          )}
          {debrief && reward && <Debrief debrief={debrief} reward={reward} onReplay={onReplay} />}
        </AnimatePresence>
        <div ref={listEnd} />
      </main>

      {!debrief && (
        <footer className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-ink">
          <div className="mx-auto w-full max-w-[760px] px-3 pt-3 sm:px-6">
            <AnimatePresence>
              {hint && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setDraft(hint)}
                  className="mb-2 flex w-full items-center gap-2 rounded-xl bg-bal-500 px-3 py-2 text-left text-ink"
                >
                  <LightbulbIcon size={20} weight="fill" className="shrink-0" />
                  <span lang="en" className="font-semibold">
                    {hint}
                  </span>
                  <span className="ml-auto shrink-0 text-sm font-bold">Kullan</span>
                </motion.button>
              )}
            </AnimatePresence>
            {!finished ? (
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() => void askHint()}
                  className="btn3d !h-[52px] shrink-0 !px-3"
                  data-variant="onDark"
                  aria-label="İpucu al"
                  disabled={busy}
                >
                  <LightbulbIcon size={22} weight="fill" />
                  <span className="hidden sm:inline">İpucu</span>
                </button>
                <div className="min-w-0 flex-1">
                  <ChatInput value={draft} onChange={setDraft} onSend={() => void send()} busy={busy} dark placeholder="İngilizce yaz…" />
                </div>
              </div>
            ) : (
              <p className="py-3 text-center text-sm text-sis-300">Senaryo tamamlandı.</p>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}

function Debrief({ debrief, reward, onReplay }: { debrief: DebriefResult; reward: RewardResult; onReplay: () => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springs.bouncy}
      className="mt-6 rounded-[24px] bg-white p-5 text-ink"
      aria-labelledby="debrief-title"
    >
      <h2 id="debrief-title" className="font-display text-2xl font-extrabold">
        Bruno'nun değerlendirmesi
      </h2>
      <div className="mt-3 flex items-center gap-1" aria-label={`5 üzerinden ${debrief.score}`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <motion.svg
            key={i}
            viewBox="0 0 80 92"
            width="30"
            height="34"
            aria-hidden="true"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...springs.bouncy, delay: 0.15 + i * 0.08 }}
          >
            <path
              d="M40 4 L76 25 L76 67 L40 88 L4 67 L4 25 Z"
              fill={i <= debrief.score ? '#FFB627' : '#E4EEEC'}
              stroke={i <= debrief.score ? '#FFB627' : '#E4EEEC'}
              strokeWidth="8"
              strokeLinejoin="round"
            />
          </motion.svg>
        ))}
        <span className="ml-2 font-display font-bold">{debrief.score}/5</span>
      </div>
      <ul className="mt-4 grid gap-1.5">
        {debrief.goals.map((g) => (
          <li key={g.id} className={cx('flex items-center gap-2', !g.done && 'text-sis-700')}>
            {g.done ? <CheckIcon size={18} color="#0B8478" /> : <span className="h-[18px] w-[18px] rounded-full border-2 border-sis-300" aria-hidden="true" />}
            {g.labelTr}
          </li>
        ))}
      </ul>
      {debrief.corrections.length > 0 && (
        <div className="mt-4 rounded-2xl bg-mercan-50 p-4">
          <p className="font-display font-bold text-mercan-700">Daha doğal söylemek için</p>
          <ul className="mt-2 grid gap-2 text-[15px]">
            {debrief.corrections.map((c) => (
              <li key={`${c.from}-${c.to}`}>
                <span lang="en" className="text-mercan-700 line-through">
                  {c.from}
                </span>{' '}
                →{' '}
                <span lang="en" className="font-semibold text-turkuaz-700">
                  {c.to}
                </span>
                <span className="block text-sis-700">{c.reasonTr}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 flex items-center gap-3 font-display text-lg font-bold">
        <span className="text-bal-700">+{reward.xpGained} XP</span>
        <span className="flex items-center gap-1 text-bal-900">
          <HoneyDrop size={20} /> +{reward.honeyGained} bal
        </span>
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Button3D variant="secondary" onClick={onReplay}>
          Tekrar oyna
        </Button3D>
        <Link to="/ogren" className="btn3d" data-variant="primary">
          Öğrenmeye dön
        </Link>
      </div>
    </motion.section>
  );
}
