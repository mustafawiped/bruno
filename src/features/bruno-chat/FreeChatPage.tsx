import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import { ListenButton } from '../../components/ListenButton';
import { springs } from '../../design/motion';
import { cx } from '../../lib/cx';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import { useBrunoMood } from '../../mascot/useBrunoMood';
import { brain, type ChatMessage, type LearnerContext } from '../../services/ai';
import { CHAT_SUGGESTIONS } from '../../services/ai/mockBrain';
import { useSession } from '../../stores/session';
import { ChatInput } from './ChatInput';

const newId = () => globalThis.crypto?.randomUUID?.() ?? String(Math.random());

export function FreeChatPage() {
  const profile = useSession((s) => s.profile)!;
  const ctx: LearnerContext = useMemo(
    () => ({ professionId: profile.professionId, level: profile.level, goals: profile.goals, name: profile.name }),
    [profile],
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'hello', role: 'bruno', text: `Selam ${profile.name}. İş İngilizcesiyle ilgili ne sormak istersin?` },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(CHAT_SUGGESTIONS);
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const bruno = useBrunoMood('wave');
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, streaming]);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    const history = messages;
    setMessages((m) => [...m, { id: newId(), role: 'user', text }]);
    setDraft('');
    setSuggestions([]);
    setBusy(true);
    const controller = new AbortController();
    abort.current = controller;
    try {
      for await (const ev of brain.chat(history, text, ctx, controller.signal)) {
        if (ev.type === 'mood') bruno.play(ev.mood, { hold: ev.mood !== 'idle' });
        else if (ev.type === 'token') setStreaming((s) => (s ?? '') + ev.text);
        else if (ev.type === 'done') {
          setStreaming(null);
          setMessages((m) => [...m, ev.message]);
          setSuggestions(ev.suggestions ?? []);
        }
      }
    } catch {
      setStreaming(null);
      setMessages((m) => [...m, { id: newId(), role: 'bruno', text: 'Şu an yanıt veremedim. Sorunu tekrar gönder.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-[760px] flex-col px-4 pt-4 sm:px-6 lg:pt-2">
      <div className="flex items-center gap-2">
        <Link to="/bruno" aria-label="Bruno'ya dön" className="grid h-11 w-11 place-items-center rounded-xl text-sis-500 hover:bg-sis-50">
          <ArrowLeftIcon size={24} weight="bold" />
        </Link>
        <h1 className="font-display text-[28px] font-extrabold">Serbest sohbet</h1>
      </div>
      <p className="mt-1 text-sis-700">Bu önizlemede Bruno hazır bir soru setinden yanıt veriyor; Gemini bağlandığında her soruyu yanıtlayacak.</p>

      <div className="mt-5 flex items-end gap-3">
        <div className="w-20 shrink-0 sm:w-24">
          <BrunoMascot mood={bruno.mood} nonce={bruno.nonce} outfit={profile.professionId} />
        </div>
        <div className="mb-3 font-display text-sm font-bold text-sis-500">{busy ? 'Bruno yazıyor…' : 'Bruno çevrimiçi'}</div>
      </div>

      <ul className="mt-4 flex flex-col gap-3" aria-live="polite">
        {messages.map((m) => (
          <motion.li
            key={m.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.snappy}
            className={cx('max-w-[90%]', m.role === 'user' && 'ml-auto')}
          >
            <div
              className={cx(
                'rounded-2xl px-4 py-2.5 text-[17px] leading-snug',
                m.role === 'bruno' ? 'rounded-bl-md border-2 border-sis-200 bg-white' : 'rounded-br-md bg-turkuaz-500 font-semibold text-ink',
              )}
            >
              {m.text}
            </div>
            {m.phrases && m.phrases.length > 0 && (
              <ul className="mt-2 grid gap-2">
                {m.phrases.map((p) => (
                  <li key={p.en} className="flex items-center justify-between gap-3 rounded-2xl bg-turkuaz-50 px-4 py-2.5">
                    <span>
                      <span lang="en" className="block font-semibold">
                        {p.en}
                      </span>
                      <span className="block text-sm text-sis-700">{p.tr}</span>
                    </span>
                    <ListenButton text={p.en} />
                  </li>
                ))}
              </ul>
            )}
          </motion.li>
        ))}
        {streaming !== null && (
          <li className="max-w-[90%] rounded-2xl rounded-bl-md border-2 border-sis-200 bg-white px-4 py-2.5 text-[17px] leading-snug">{streaming || '…'}</li>
        )}
      </ul>

      {suggestions.length > 0 && !busy && (
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Örnek sorular">
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => void ask(s)} className="chip3d max-w-full !whitespace-normal text-left !text-[15px] !leading-snug">
              {s}
            </button>
          ))}
        </div>
      )}
      <div ref={end} className="h-4" />

      <div className="sticky bottom-[88px] z-10 mt-4 bg-white pb-3 pt-2 lg:bottom-0">
        <ChatInput
          value={draft}
          onChange={setDraft}
          onSend={() => void ask(draft)}
          busy={busy}
          placeholder="Sorunu yaz: Toplantıda nasıl söz alırım?"
          onListening={(on) => bruno.play(on ? 'listening' : 'idle', { hold: on })}
        />
      </div>
    </div>
  );
}
