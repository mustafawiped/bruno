import { useState } from 'react';
import { useSession } from '../../stores/session';
import { useNow, formatDuration } from '../../hooks/useNow';
import { dayKey } from '../../lib/dates';
import { currentHearts, MAX_HEARTS, msToNextHeart, REFILL_COST } from '../../lib/hearts';
import { FREEZE_COST } from '../../lib/rewards';
import { streakStatus, visibleStreak, type StreakStatus } from '../../lib/streak';
import { MAX_FREEZES } from '../../services/progress/progressService';
import { Button3D } from '../Button3D';
import { Heart, HoneyDrop, TeaGlass, type TeaState } from '../icons';
import { Modal } from '../Modal';

type Panel = 'streak' | 'honey' | 'hearts' | null;

export function teaStateFor(status: StreakStatus): TeaState {
  if (status === 'done-today' || status === 'pending') return 'hot';
  return status === 'none' ? 'none' : 'cold';
}

const STREAK_TEXT: Record<StreakStatus, string> = {
  'done-today': 'Bugünkü çayın demlendi. Yarın bir ders daha, seri büyüsün.',
  pending: 'Bugün bir ders bitir, serin devam etsin.',
  'at-risk': 'Çayın soğuyor. Gün bitmeden bir ders yap.',
  broken: 'Serin bozuldu. Bugün bir dersle yeniden başlat.',
  none: 'İlk dersinle serin başlar.',
};

export function StatsBar({ className }: { className?: string }) {
  const snapshot = useSession((s) => s.snapshot);
  const refillHearts = useSession((s) => s.refillHearts);
  const buyFreeze = useSession((s) => s.buyFreeze);
  const now = useNow(30_000);
  const [panel, setPanel] = useState<Panel>(null);
  const [note, setNote] = useState('');
  if (!snapshot) return null;

  const st = snapshot.stats;
  const status = streakStatus(st.streak, now);
  const streak = visibleStreak(st.streak, dayKey(now));
  const hearts = currentHearts(st.hearts, now.getTime()).hearts;
  const nextHeart = msToNextHeart(st.hearts, now.getTime());

  const open = (p: Panel) => {
    setNote('');
    setPanel(p);
  };

  const heartsFull = hearts >= MAX_HEARTS;
  const refill = async () => {
    if (heartsFull) return setNote('Canların zaten dolu. Bal harcamana gerek yok.');
    if (st.honey < REFILL_COST) return setNote(`Yeterli balın yok. ${REFILL_COST} bal gerekiyor; ders bitirerek bal kazanırsın.`);
    if (await refillHearts()) setNote('Canların doldu.');
  };
  const freeze = async () => {
    if (st.streak.freezes >= MAX_FREEZES) return setNote('En fazla iki kış uykusu saklayabilirsin.');
    if (st.honey < FREEZE_COST) return setNote(`Yeterli balın yok. ${FREEZE_COST} bal gerekiyor.`);
    if (await buyFreeze()) setNote('Kış uykusu hazır. Bir gün gelemezsen serin korunur.');
  };

  return (
    <>
      <div className={className ?? 'flex items-center gap-1.5 sm:gap-2'}>
        <button type="button" className="pill" onClick={() => open('streak')} aria-label={`Seri: ${streak} gün`}>
          <TeaGlass state={teaStateFor(status)} size={20} />
          <span className={status === 'done-today' || status === 'pending' ? '' : 'text-sis-500'}>{streak}</span>
        </button>
        <button type="button" className="pill" onClick={() => open('honey')} aria-label={`Bal: ${st.honey}`}>
          <HoneyDrop size={18} />
          <span>{st.honey}</span>
        </button>
        <button type="button" className="pill" onClick={() => open('hearts')} aria-label={`Can: ${hearts}`}>
          <Heart size={20} empty={hearts === 0} />
          <span>{hearts}</span>
        </button>
      </div>

      <Modal open={panel !== null} onClose={() => setPanel(null)} title="Durum">
        {panel === 'streak' && (
          <div className="flex flex-col items-center text-center">
            <TeaGlass state={teaStateFor(status)} steaming={status === 'done-today'} size={64} />
            <h2 className="mt-3 text-2xl font-extrabold">{streak} günlük seri</h2>
            <p className="mt-2 text-sis-700">{STREAK_TEXT[status]}</p>
            <div className="mt-5 w-full rounded-2xl bg-sis-50 p-4 text-left">
              <p className="font-display font-bold">
                Kış uykusu: {st.streak.freezes}/{MAX_FREEZES}
              </p>
              <p className="mt-1 text-sm text-sis-700">Bir gün ders yapamazsan Bruno kış uykusuna yatar, serin bozulmaz.</p>
              <Button3D variant="reward" size="sm" className="mt-3" onClick={freeze}>
                Kış uykusu al, {FREEZE_COST} bal
              </Button3D>
            </div>
          </div>
        )}
        {panel === 'honey' && (
          <div className="flex flex-col items-center text-center">
            <HoneyDrop size={56} />
            <h2 className="mt-3 text-2xl font-extrabold">{st.honey} bal</h2>
            <p className="mt-2 text-sis-700">Her ders 5 bal, hatasız ders 10 bal, her senaryo 10 bal kazandırır.</p>
            <div className="mt-5 grid w-full gap-3">
              <Button3D variant="secondary" idle={heartsFull || st.honey < REFILL_COST} onClick={refill}>
                {heartsFull ? 'Canların dolu' : `Canları doldur, ${REFILL_COST} bal`}
              </Button3D>
              <Button3D variant="secondary" onClick={freeze}>
                Kış uykusu al, {FREEZE_COST} bal
              </Button3D>
            </div>
          </div>
        )}
        {panel === 'hearts' && (
          <div className="flex flex-col items-center text-center">
            <div className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: MAX_HEARTS }, (_, i) => (
                <Heart key={i} size={36} empty={i >= hearts} />
              ))}
            </div>
            <h2 className="mt-3 text-2xl font-extrabold">{hearts} can</h2>
            <p className="mt-2 text-sis-700">
              {hearts >= MAX_HEARTS
                ? 'Canların dolu. Yanlış cevapta bir can gider.'
                : `Sonraki can ${formatDuration(nextHeart ?? 0)} içinde dolar.`}
            </p>
            {hearts < MAX_HEARTS && (
              <Button3D className="mt-5" variant="reward" onClick={refill}>
                Canları doldur, {REFILL_COST} bal
              </Button3D>
            )}
          </div>
        )}
        {note && (
          <p className="mt-4 rounded-xl bg-sis-50 px-3 py-2 text-center text-sm font-semibold text-sis-700" role="status">
            {note}
          </p>
        )}
        <Button3D variant="ghost" block className="mt-2" onClick={() => setPanel(null)}>
          Kapat
        </Button3D>
      </Modal>
    </>
  );
}
