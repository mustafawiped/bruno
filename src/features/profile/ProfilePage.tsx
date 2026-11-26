import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { professionMeta } from '../../content/professions';
import { Button3D } from '../../components/Button3D';
import { HexBadge } from '../../components/icons';
import { Modal } from '../../components/Modal';
import { ProfessionSwitcher } from '../../components/ProfessionSwitcher';
import { springs } from '../../design/motion';
import { careerLevel, careerTitle } from '../../lib/career';
import { cx } from '../../lib/cx';
import { initialsOf } from '../../lib/random';
import { leagueTierFor } from '../../services/league/leagueService';
import { BADGES } from '../../services/progress/badges';
import { DAILY_GOALS, type DailyGoalXp } from '../../services/profile/profileService';
import { sttSupported } from '../../services/speech/stt';
import { Wordmark } from '../../mascot/BrunoMark';
import { useSession } from '../../stores/session';

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx('relative h-8 w-14 shrink-0 rounded-full transition-colors', checked ? 'bg-turkuaz-500' : 'bg-sis-200')}
    >
      <motion.span
        layout
        transition={springs.snappy}
        className="absolute top-1 h-6 w-6 rounded-full bg-white shadow-[0_2px_0_rgba(14,47,53,0.15)]"
        style={{ left: checked ? 28 : 4 }}
      />
    </button>
  );
}

export function ProfilePage() {
  const navigate = useNavigate();
  const profile = useSession((s) => s.profile)!;
  const snapshot = useSession((s) => s.snapshot);
  const settings = useSession((s) => s.settings);
  const setSettings = useSession((s) => s.setSettings);
  const updateProfile = useSession((s) => s.updateProfile);
  const resetAll = useSession((s) => s.resetAll);
  const [confirmReset, setConfirmReset] = useState(false);

  const meta = professionMeta(profile.professionId);
  const profXp = snapshot?.byProfession[profile.professionId]?.xp ?? 0;
  const level = careerLevel(profXp);
  const stats = snapshot?.stats;
  const joined = new Date(profile.createdAt).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const earned = new Set(stats?.badges ?? []);

  return (
    <div className="mx-auto max-w-[720px] px-4 pt-2 sm:px-6">
      <h1 className="sr-only">Profil</h1>

      {/* ID badge on a lanyard: this page's one orchestrated moment */}
      <div className="flex flex-col items-center">
        <motion.div
          initial={{ rotate: -9 }}
          animate={{ rotate: [-9, 6, -3.5, 1.5, 0] }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '50% 0%' }}
          className="flex flex-col items-center"
        >
          <div className="h-16 w-6 rounded-b-md bg-turkuaz-500" aria-hidden="true" />
          <div className="-mt-1 h-5 w-10 rounded-md border-2 border-sis-300 bg-sis-100" aria-hidden="true" />
          <section className="card-lip -mt-1 w-[280px] overflow-hidden sm:w-[320px]" aria-label="Yaka kartı">
            <div className="flex items-center justify-between bg-turkuaz-500 px-4 py-2.5">
              <Wordmark className="text-[24px] leading-none text-ink" />
              <span className="font-display text-sm font-bold text-turkuaz-900">Bruno ID {profile.brunoId}</span>
            </div>
            <div className="flex flex-col items-center px-5 pb-5 pt-5 text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full bg-bal-100 font-display text-3xl font-extrabold text-bal-900" aria-hidden="true">
                {initialsOf(profile.name)}
              </span>
              <p className="mt-3 font-display text-2xl font-extrabold">{profile.name}</p>
              <p className="font-display text-lg font-bold text-turkuaz-700">{careerTitle(profXp, meta.nameTr)}</p>
              <p className="mt-1 text-sm text-sis-700">{joined} tarihinden beri öğreniyor</p>
              <div className="mt-4 w-full text-left">
                <div className="flex justify-between text-sm font-semibold text-sis-700">
                  <span>{level.titleTr}</span>
                  <span>{level.nextMinXp ? `${profXp}/${level.nextMinXp} XP` : 'En üst unvan'}</span>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-sis-100">
                  <motion.div
                    className="h-full rounded-full bg-bal-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round(level.progress * 100)}%` }}
                    transition={{ ...springs.soft, delay: 0.6 }}
                  />
                </div>
              </div>
            </div>
          </section>
        </motion.div>
      </div>

      {stats && (
        <section className="mt-8" aria-labelledby="istatistik">
          <h2 id="istatistik" className="font-display text-2xl font-extrabold">
            İstatistikler
          </h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Toplam XP', stats.totalXp.toLocaleString('tr-TR')],
              ['En uzun seri', `${stats.streak.longest} gün`],
              ['Ders', String(stats.lessonsDone)],
              ['Lig', leagueTierFor(stats.totalXp)],
            ].map(([k, v]) => (
              <div key={k} className="card-lip p-4">
                <dt className="text-sm font-semibold text-sis-700">{k}</dt>
                <dd className="mt-1 font-display text-2xl font-extrabold">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mt-8" aria-labelledby="rozetler">
        <h2 id="rozetler" className="font-display text-2xl font-extrabold">
          Rozetler
        </h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BADGES.map((b) => {
            const on = earned.has(b.id);
            return (
              <li key={b.id} className={cx('flex flex-col items-center rounded-[20px] p-3 text-center', on ? 'bg-bal-50' : 'bg-sis-50')}>
                <HexBadge size={52} earned={on} />
                <p className={cx('mt-2 font-display font-bold', !on && 'text-sis-500')}>{b.nameTr}</p>
                <p className="text-[13px] leading-snug text-sis-700">{b.descTr}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-8 pb-6" aria-labelledby="ayarlar">
        <h2 id="ayarlar" className="font-display text-2xl font-extrabold">
          Ayarlar
        </h2>
        <div className="card-lip mt-3 divide-y-2 divide-sis-100">
          <div className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="font-display font-bold">Ses efektleri</p>
              <p className="text-sm text-sis-700">Doğru, yanlış ve kutlama sesleri</p>
            </div>
            <Toggle checked={settings.sound} onChange={(v) => void setSettings({ sound: v })} label="Ses efektleri" />
          </div>
          <div className="p-4">
            <p className="font-display font-bold">Günlük hedef</p>
            <div className="mt-2 grid grid-cols-4 gap-2" role="radiogroup" aria-label="Günlük hedef">
              {DAILY_GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={profile.dailyGoalXp === g}
                  onClick={() => void updateProfile({ dailyGoalXp: g as DailyGoalXp })}
                  className="choice3d !min-h-11 justify-center !px-2 !text-[15px]"
                  data-state={profile.dailyGoalXp === g ? 'selected' : undefined}
                >
                  {g} XP
                </button>
              ))}
            </div>
          </div>
          {sttSupported() && (
            <div className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="font-display font-bold">Mikrofon</p>
                <p className="text-sm text-sis-700">
                  {settings.micConsent === 'granted'
                    ? 'Açık. Konuşman tarayıcının ses hizmetine gönderilir.'
                    : settings.micConsent === 'denied'
                      ? 'Kapalı. Konuşma alıştırmaları atlanır.'
                      : 'İlk kullanımda sorulacak.'}
                </p>
              </div>
              <Toggle
                checked={settings.micConsent === 'granted'}
                onChange={(v) => void setSettings({ micConsent: v ? 'granted' : 'denied' })}
                label="Mikrofon"
              />
            </div>
          )}
          <div className="p-4">
            <p className="mb-2 font-display font-bold">Meslek</p>
            <ProfessionSwitcher variant="card" />
          </div>
          <div className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="font-display font-bold">İlerlemeyi sıfırla</p>
              <p className="text-sm text-sis-700">Profilin, serin ve tüm derslerin silinir.</p>
            </div>
            <Button3D variant="secondary" size="sm" className="!text-mercan-700" onClick={() => setConfirmReset(true)}>
              Sıfırla
            </Button3D>
          </div>
        </div>
      </section>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} labelledBy="reset-title">
        <h2 id="reset-title" className="text-2xl font-extrabold">
          Her şeyi sıfırlayalım mı?
        </h2>
        <p className="mt-2 text-sis-700">Profilin, serin, balın ve tüm ders ilerlemen bu cihazdan silinir. Bu işlem geri alınamaz.</p>
        <div className="mt-6 grid gap-3">
          <Button3D variant="danger" onClick={async () => {
            await resetAll();
            setConfirmReset(false);
            navigate('/', { replace: true });
          }}>
            Sıfırla
          </Button3D>
          <Button3D variant="ghost" onClick={() => setConfirmReset(false)} data-autofocus>
            Vazgeç
          </Button3D>
        </div>
      </Modal>
    </div>
  );
}
