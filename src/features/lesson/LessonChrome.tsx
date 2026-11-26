import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { XIcon } from '@phosphor-icons/react';
import type { OutfitId } from '../../content/types';
import { Button3D } from '../../components/Button3D';
import { CheckIcon, CrossIcon, Heart } from '../../components/icons';
import { ListenButton } from '../../components/ListenButton';
import { Modal } from '../../components/Modal';
import { ProgressBar } from '../../components/ProgressBar';
import { springs } from '../../design/motion';
import { REFILL_COST } from '../../lib/hearts';
import { cx } from '../../lib/cx';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import type { BrunoMood } from '../../mascot/moods';
import type { CheckResult } from './engine';

export function LessonTopBar({
  progress,
  combo,
  hearts,
  onExit,
}: {
  progress: number;
  combo: number;
  hearts: number;
  onExit: () => void;
}) {
  return (
    <header className="mx-auto flex w-full max-w-[720px] items-center gap-3 px-3 pt-3 sm:gap-4 sm:px-6 sm:pt-6">
      <button
        type="button"
        onClick={onExit}
        aria-label="Dersten çık"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sis-300 transition-colors hover:bg-sis-50 hover:text-sis-500"
      >
        <XIcon size={26} weight="bold" />
      </button>
      <div className="relative flex-1">
        <ProgressBar value={progress} combo={combo >= 3} />
        <AnimatePresence>
          {combo >= 3 && (
            <motion.span
              key={combo}
              initial={{ opacity: 0, y: -6, scale: 0.7 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={springs.bouncy}
              className="absolute right-0 top-full mt-2 rounded-full border-2 border-bal-100 bg-bal-50 px-2.5 py-0.5 font-display text-sm font-extrabold text-bal-900"
            >
              {combo} doğru üst üste
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <span className="flex shrink-0 items-center gap-1.5 font-display text-lg font-extrabold" aria-label={`${hearts} can`}>
        <motion.span
          key={hearts}
          initial={{ scale: 0.6, rotate: -14 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={springs.bouncy}
          className="flex"
        >
          <Heart size={26} empty={hearts === 0} />
        </motion.span>
        <span aria-hidden="true">{hearts}</span>
      </span>
    </header>
  );
}

const PRAISE = ['Harika!', 'Tam isabet!', 'Çok doğal!', 'Aynen böyle!'];

export function FeedbackSheet({
  result,
  praiseIndex,
  outfit,
  bruno,
  listenText,
  onContinue,
}: {
  result: CheckResult | null;
  praiseIndex: number;
  outfit: OutfitId;
  bruno: { mood: BrunoMood; nonce: number };
  listenText?: string;
  onContinue: () => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!result) return;
    const t = window.setTimeout(() => button.current?.focus({ preventScroll: true }), 250);
    return () => window.clearTimeout(t);
  }, [result]);

  const ok = result?.verdict !== 'incorrect';
  const title = !result
    ? ''
    : result.skipped
      ? 'Sonra tekrar soracağım'
      : result.verdict === 'correct'
        ? PRAISE[praiseIndex % PRAISE.length]
        : result.verdict === 'almost'
          ? 'Neredeyse!'
          : 'Doğru cevap:';

  return (
    <AnimatePresence>
      {result && (
        <motion.div
          key="sheet"
          role="status"
          aria-live="polite"
          initial={{ y: '105%' }}
          animate={{ y: 0 }}
          exit={{ y: '105%' }}
          transition={springs.soft}
          className={cx('fixed inset-x-0 bottom-0 z-40 rounded-t-[28px]', ok ? 'bg-turkuaz-50' : 'bg-mercan-50')}
        >
          <div className="safe-bottom mx-auto flex w-full max-w-[720px] flex-col gap-4 px-4 pt-5 sm:flex-row sm:items-end sm:px-6 sm:pt-6">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div className="-mb-2 hidden w-16 shrink-0 sm:block">
                <BrunoMascot mood={bruno.mood} nonce={bruno.nonce} outfit={outfit} />
              </div>
              <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full sm:hidden', ok ? 'bg-turkuaz-500' : 'bg-mercan-500')}>
                {ok ? <CheckIcon color="#0E2F35" /> : <CrossIcon color="#fff" />}
              </span>
              <div className="min-w-0">
                <h2 className={cx('font-display text-2xl font-extrabold', ok ? 'text-turkuaz-700' : 'text-mercan-700')}>{title}</h2>
                {result.verdict === 'almost' && result.correctAnswer && (
                  <p className="mt-1 text-turkuaz-900">
                    Doğrusu: <span lang="en" className="font-semibold">{result.correctAnswer}</span>
                  </p>
                )}
                {result.verdict === 'incorrect' && result.correctAnswer && (
                  <p lang="en" className="mt-1 text-lg font-semibold text-mercan-900">
                    {result.correctAnswer}
                  </p>
                )}
                {result.feedbackTr && <p className={cx('mt-1', ok ? 'text-turkuaz-900' : 'text-mercan-700')}>{result.feedbackTr}</p>}
                {result.corrections?.map((c) => (
                  <p key={`${c.from}-${c.to}`} className="mt-1 text-sm text-mercan-700">
                    <span lang="en" className="line-through">{c.from}</span> → <span lang="en" className="font-semibold">{c.to}</span>: {c.reasonTr}
                  </p>
                ))}
                {result.betterVersions && result.betterVersions.length > 0 && result.verdict !== 'incorrect' && (
                  <p className="mt-1 text-sm text-turkuaz-900">
                    Daha doğal: <span lang="en" className="font-semibold">{result.betterVersions[0]}</span>
                  </p>
                )}
                {result.explainTr && <p className={cx('mt-1 text-sm', ok ? 'text-turkuaz-900' : 'text-mercan-700')}>{result.explainTr}</p>}
              </div>
            </div>
            <div className="flex shrink-0 gap-3">
              {listenText && <ListenButton text={listenText} className="!h-[52px] !w-[52px]" label="Doğru cümleyi dinle" />}
              <Button3D ref={button} variant={ok ? 'primary' : 'danger'} className="flex-1 sm:min-w-[180px]" onClick={onContinue}>
                {ok ? 'Devam et' : 'Anladım'}
              </Button3D>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function LessonFooter({
  mode,
  ready,
  checking,
  hint,
  onSkip,
  onCheck,
  onContinue,
}: {
  mode: 'check' | 'continue' | 'none' | 'checkOnly';
  ready: boolean;
  checking: boolean;
  hint: boolean;
  onSkip: () => void;
  onCheck: () => void;
  onContinue: () => void;
}) {
  return (
    <footer className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t-2 border-sis-100 bg-white">
      <div className="relative mx-auto flex w-full max-w-[720px] gap-3 px-4 pt-4 sm:justify-between sm:px-6">
        <AnimatePresence>
          {hint && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={springs.bouncy}
              className="absolute -top-12 right-4 rounded-xl border-2 border-sis-200 bg-white px-3 py-1.5 text-sm font-semibold text-sis-700 sm:right-6"
              role="status"
            >
              Önce bir cevap ver
            </motion.p>
          )}
        </AnimatePresence>
        {mode === 'continue' && (
          <Button3D block className="sm:ml-auto sm:w-auto sm:min-w-[200px]" onClick={onContinue}>
            Devam et
          </Button3D>
        )}
        {mode === 'none' && <p className="flex min-h-[52px] w-full items-center justify-center font-semibold text-sis-500">Eşleşen çiftlere dokun.</p>}
        {(mode === 'check' || mode === 'checkOnly') && (
          <>
            {mode === 'check' && (
              <Button3D variant="secondary" className="flex-1 sm:flex-none sm:min-w-[140px]" onClick={onSkip}>
                Atla
              </Button3D>
            )}
            <Button3D idle={!ready} disabled={checking} className={cx('flex-1 sm:flex-none sm:min-w-[200px]', mode === 'checkOnly' && 'sm:ml-auto')} onClick={onCheck}>
              {checking ? 'Bruno bakıyor…' : 'Kontrol et'}
            </Button3D>
          </>
        )}
      </div>
    </footer>
  );
}

export function ExitDialog({ open, onStay, onLeave }: { open: boolean; onStay: () => void; onLeave: () => void }) {
  return (
    <Modal open={open} onClose={onStay} labelledBy="exit-title">
      <div className="flex flex-col items-center text-center">
        <div className="w-28">
          <BrunoMascot mood="oops" />
        </div>
        <h2 id="exit-title" className="mt-2 text-2xl font-extrabold">
          Dersten çıkmak istiyor musun?
        </h2>
        <p className="mt-2 text-sis-700">Dersten çıkarsan bu dersteki ilerlemen kaydedilmez.</p>
        <div className="mt-6 grid w-full gap-3">
          <Button3D onClick={onStay} data-autofocus>
            Derse devam et
          </Button3D>
          <Button3D variant="ghost" className="!text-mercan-700" onClick={onLeave}>
            Çık
          </Button3D>
        </div>
      </div>
    </Modal>
  );
}

export function OutOfHearts({
  open,
  honey,
  onRefill,
  onLeave,
}: {
  open: boolean;
  honey: number;
  onRefill: () => void;
  onLeave: () => void;
}) {
  const enough = honey >= REFILL_COST;
  return (
    <Modal open={open} onClose={onLeave} labelledBy="hearts-title">
      <div className="flex flex-col items-center text-center">
        <div className="w-28">
          <BrunoMascot mood="sleepy" />
        </div>
        <h2 id="hearts-title" className="mt-2 text-2xl font-extrabold">
          Canın bitti
        </h2>
        <p className="mt-2 text-sis-700">
          Canlar 4 saatte bir dolar. {enough ? 'Balla hemen doldurabilirsin.' : `Doldurmak için ${REFILL_COST} bal gerekiyor; şu an ${honey} balın var.`}
        </p>
        <div className="mt-6 grid w-full gap-3">
          <Button3D variant="reward" idle={!enough} onClick={() => enough && onRefill()} data-autofocus>
            Canları doldur, {REFILL_COST} bal
          </Button3D>
          <Button3D variant="ghost" onClick={onLeave}>
            Dersten çık
          </Button3D>
        </div>
      </div>
    </Modal>
  );
}
