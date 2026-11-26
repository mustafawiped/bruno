import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeftIcon, CopyIcon } from '@phosphor-icons/react';
import { Button3D } from '../../components/Button3D';
import { BrunoBubble } from '../../components/BrunoBubble';
import { springs } from '../../design/motion';
import { playSfx } from '../../design/sfx';
import { useBrunoMood } from '../../mascot/useBrunoMood';
import { brain, type EmailReview, type LearnerContext } from '../../services/ai';
import { contentService } from '../../services/content/contentService';
import { useSession } from '../../stores/session';

/** Highlight each corrected phrase inside the corrected email. */
function highlight(text: string, phrases: string[]): ReactNode[] {
  const unique = [...new Set(phrases.filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!unique.length) return [text];
  const escaped = unique.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'g'));
  return parts.map((part, i) =>
    unique.includes(part) ? (
      <mark key={i} className="rounded bg-turkuaz-100 px-0.5 text-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function EmailWorkshopPage() {
  const profile = useSession((s) => s.profile)!;
  const samples = useMemo(() => contentService.emailSamplesFor(profile.professionId), [profile.professionId]);
  const ctx: LearnerContext = { professionId: profile.professionId, level: profile.level, goals: profile.goals, name: profile.name };
  const [text, setText] = useState('');
  const [review, setReview] = useState<EmailReview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const bruno = useBrunoMood('idle');

  const run = async () => {
    if (text.trim().length < 20) {
      setError('Bruno\'nun inceleyebilmesi için en az bir iki cümle yaz ya da bir örnek seç.');
      return;
    }
    setError('');
    setBusy(true);
    setReview(null);
    bruno.play('thinking', { hold: true });
    const r = await brain.reviewEmail(text, ctx);
    setBusy(false);
    setReview(r);
    bruno.play(r.mood);
    playSfx(r.changes.length ? 'pop' : 'ok');
  };

  const copy = async () => {
    if (!review) return;
    try {
      await navigator.clipboard.writeText(review.correctedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError('Kopyalanamadı. Metni seçip elle kopyalayabilirsin.');
    }
  };

  return (
    <div className="mx-auto max-w-[760px] px-4 pt-4 sm:px-6 lg:pt-2">
      <div className="flex items-center gap-2">
        <Link to="/bruno" aria-label="Bruno'ya dön" className="grid h-11 w-11 place-items-center rounded-xl text-sis-500 hover:bg-sis-50">
          <ArrowLeftIcon size={24} weight="bold" />
        </Link>
        <h1 className="font-display text-[28px] font-extrabold">E-posta atölyesi</h1>
      </div>

      <BrunoBubble className="mt-4" mood={bruno.mood} nonce={bruno.nonce} outfit={profile.professionId}>
        <p className="text-[17px] font-semibold leading-snug">
          {busy
            ? 'Okuyorum…'
            : review
              ? review.changes.length
                ? `${review.changes.length} düzeltme buldum. Aşağıda nedenleriyle birlikte.`
                : 'Bilinen hata kalıplarından birine rastlamadım.'
              : 'Taslağını yapıştır, ben düzelteyim. Ya da bir örnekle başla.'}
        </p>
      </BrunoBubble>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Örnek taslaklar">
        {samples.map((s) => (
          <button
            key={s.id}
            type="button"
            className="chip3d max-w-full !whitespace-normal text-left !text-[15px] !leading-snug"
            onClick={() => {
              setText(s.draft);
              setReview(null);
              setError('');
              playSfx('tap');
            }}
          >
            Örnek: {s.titleTr}
          </button>
        ))}
      </div>

      <label htmlFor="email-draft" className="mt-5 block font-display font-bold">
        Taslağın
      </label>
      <textarea
        id="email-draft"
        lang="en"
        rows={9}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setError('');
        }}
        placeholder={'Hi Sarah,\n\nI am writing to inform you that…'}
        className="mt-2 w-full resize-y rounded-2xl border-2 border-sis-200 bg-white p-4 text-[16px] leading-relaxed shadow-[0_2px_0_var(--color-sis-200)] outline-none transition-colors placeholder:text-sis-500 focus:border-turkuaz-500"
      />
      {error && (
        <p role="alert" className="mt-2 font-semibold text-mercan-700">
          {error}
        </p>
      )}
      <div className="mt-4 flex justify-end">
        <Button3D onClick={() => void run()} disabled={busy} idle={!text.trim()} className="w-full sm:w-auto sm:min-w-[200px]">
          {busy ? 'Bruno okuyor…' : 'İncele'}
        </Button3D>
      </div>

      <AnimatePresence>
        {review && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={springs.soft}
            className="mt-8 grid gap-4 pb-8"
            aria-labelledby="review-title"
          >
            <h2 id="review-title" className="font-display text-2xl font-extrabold">
              Bruno'nun değerlendirmesi
            </h2>
            <div className="card-lip p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display font-bold">Düzeltilmiş hali</p>
                <Button3D size="sm" variant="secondary" onClick={() => void copy()}>
                  <CopyIcon size={18} weight="bold" /> {copied ? 'Kopyalandı' : 'Kopyala'}
                </Button3D>
              </div>
              <p lang="en" className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed">
                {highlight(review.correctedText, review.changes.map((c) => c.to))}
              </p>
            </div>
            {review.changes.length > 0 && (
              <div className="card-lip p-4">
                <p className="font-display font-bold">Değişiklikler</p>
                <ul className="mt-3 grid gap-3">
                  {review.changes.map((c, i) => (
                    <motion.li
                      key={`${c.from}-${c.to}`}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ ...springs.bouncy, delay: 0.1 + i * 0.06 }}
                      className="rounded-xl bg-sis-50 p-3"
                    >
                      <p>
                        <span lang="en" className="text-mercan-700 line-through">
                          {c.from}
                        </span>{' '}
                        →{' '}
                        <span lang="en" className="font-semibold text-turkuaz-700">
                          {c.to}
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-sis-700">{c.reasonTr}</p>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}
            <p className="rounded-2xl bg-bal-50 p-4 text-bal-900">
              <span className="font-display font-bold">Ton: </span>
              {review.toneTr}
            </p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
