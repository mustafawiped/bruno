import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import type { OutfitId } from '../../content/types';
import { Button3D } from '../../components/Button3D';
import { fireConfetti } from '../../components/confetti';
import { HexBadge, HoneyDrop, TeaGlass } from '../../components/icons';
import { Odometer } from '../../components/Odometer';
import { springs } from '../../design/motion';
import { playSfx } from '../../design/sfx';
import { CAREER_LEVELS } from '../../lib/career';
import { cx } from '../../lib/cx';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import { badgeById } from '../../services/progress/badges';
import type { RewardResult } from '../../services/progress/progressService';

function useCountUp(to: number, ms = 800, delay = 300): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - start) / ms));
      setValue(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, delay]);
  return value;
}

const TONES = {
  bal: { frame: 'border-bal-500 bg-bal-500', text: 'text-bal-700', label: 'text-ink' },
  turkuaz: { frame: 'border-turkuaz-500 bg-turkuaz-500', text: 'text-turkuaz-700', label: 'text-ink' },
  ink: { frame: 'border-ink bg-ink', text: 'text-ink', label: 'text-white' },
} as const;

function StatCard({ label, value, tone, delay }: { label: string; value: ReactNode; tone: keyof typeof TONES; delay: number }) {
  const t = TONES[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...springs.bouncy, delay }}
      className={cx('rounded-2xl border-2 p-0.5', t.frame)}
    >
      <p className={cx('px-1 py-1 text-center font-display text-[13px] font-extrabold', t.label)}>{label}</p>
      <p className={cx('rounded-[13px] bg-white px-1 py-3 text-center font-display text-2xl font-extrabold', t.text)}>{value}</p>
    </motion.div>
  );
}

const mmss = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function Screen({ children, onContinue, label = 'Devam et' }: { children: ReactNode; onContinue: () => void; label?: string }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const t = window.setTimeout(() => btn.current?.focus({ preventScroll: true }), 900);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <main className="safe-bottom flex min-h-dvh flex-col items-center justify-between px-6 pt-10 sm:pt-16">
      <div className="flex w-full max-w-md flex-col items-center text-center">{children}</div>
      <div className="w-full max-w-md pt-8">
        <Button3D ref={btn} block onClick={onContinue}>
          {label}
        </Button3D>
      </div>
    </main>
  );
}

export function LessonComplete({
  reward,
  accuracy,
  durationMs,
  outfit,
  onContinue,
}: {
  reward: RewardResult;
  accuracy: number;
  durationMs: number;
  outfit: OutfitId;
  onContinue: () => void;
}) {
  const bruno = useRef<HTMLDivElement>(null);
  const xp = useCountUp(reward.xpGained);
  useEffect(() => {
    const t = window.setTimeout(() => fireConfetti(bruno.current), 250);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <Screen onContinue={onContinue}>
      <div ref={bruno} className="w-44 sm:w-52">
        <BrunoMascot mood="celebrate" outfit={outfit} />
      </div>
      <motion.h1
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...springs.bouncy, delay: 0.15 }}
        className="mt-4 text-4xl font-extrabold"
      >
        Ders tamam
      </motion.h1>
      <div className="mt-8 grid w-full grid-cols-3 gap-2.5 sm:gap-3">
        <StatCard label="Kazanılan XP" value={`+${xp}`} tone="bal" delay={0.3} />
        <StatCard label="Doğruluk" value={`%${accuracy}`} tone="turkuaz" delay={0.42} />
        <StatCard label="Süre" value={mmss(durationMs)} tone="ink" delay={0.54} />
      </div>
      {reward.honeyGained > 0 && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...springs.bouncy, delay: 0.75 }}
          className="mt-5 flex items-center gap-2 font-display text-lg font-bold text-bal-900"
        >
          <HoneyDrop size={22} /> +{reward.honeyGained} bal
        </motion.p>
      )}
    </Screen>
  );
}

export function StreakScreen({ reward, onContinue }: { reward: RewardResult; onContinue: () => void }) {
  const [shown, setShown] = useState(reward.streakBefore);
  useEffect(() => {
    const t = window.setTimeout(() => {
      setShown(reward.streakAfter);
      playSfx('fill');
    }, 650);
    return () => window.clearTimeout(t);
  }, [reward.streakAfter]);
  return (
    <Screen onContinue={onContinue}>
      <motion.div initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={springs.bouncy}>
        <TeaGlass state="hot" steaming={shown === reward.streakAfter} size={120} />
      </motion.div>
      <p className="mt-6 font-display text-[72px] font-extrabold leading-none text-bal-600">
        <Odometer value={shown} />
      </p>
      <h1 className="mt-2 text-3xl font-extrabold">günlük seri</h1>
      <p className="mt-3 max-w-xs text-lg text-sis-700">
        {reward.streakAfter === 1 ? 'İlk çayın demlendi. Yarın da gel, soğumasın.' : 'Çayın demlendi. Yarın da gel, soğumasın.'}
      </p>
    </Screen>
  );
}

export function AchievementScreen({
  reward,
  professionNameTr,
  outfit,
  onContinue,
}: {
  reward: RewardResult;
  professionNameTr: string;
  outfit: OutfitId;
  onContinue: () => void;
}) {
  const leveled = reward.levelAfter > reward.levelBefore;
  return (
    <Screen onContinue={onContinue}>
      <div className="w-40">
        <BrunoMascot mood="proud" outfit={outfit} />
      </div>
      {leveled && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={springs.bouncy} className="mt-4">
          <p className="font-display text-lg font-bold text-sis-700">Yeni unvan</p>
          <h1 className="text-4xl font-extrabold">
            {CAREER_LEVELS[reward.levelAfter].titleTr} {professionNameTr}
          </h1>
        </motion.div>
      )}
      {!leveled && reward.newBadges.length > 0 && (
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={springs.bouncy} className="mt-4 text-4xl font-extrabold">
          {reward.newBadges.length > 1 ? 'Yeni rozetler' : 'Yeni rozet'}
        </motion.h1>
      )}
      {reward.newBadges.length > 0 && (
        <div className="mt-8 grid w-full gap-3">
          {reward.newBadges.map((id, i) => {
            const b = badgeById(id);
            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...springs.bouncy, delay: 0.2 + i * 0.12 }}
                className="card-lip flex items-center gap-4 p-3 text-left"
              >
                <HexBadge size={48} earned />
                <span>
                  <span className="block font-display text-lg font-bold">{b.nameTr}</span>
                  <span className="block text-sis-700">{b.descTr}</span>
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </Screen>
  );
}
