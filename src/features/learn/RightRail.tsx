import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import type { Course } from '../../content/types';
import { TeaGlass } from '../../components/icons';
import { teaStateFor } from '../../components/stats/StatsBar';
import { useNow } from '../../hooks/useNow';
import { dayKey } from '../../lib/dates';
import { hashString } from '../../lib/random';
import { streakStatus, visibleStreak } from '../../lib/streak';
import { leagueService, type LeagueBoard } from '../../services/league/leagueService';
import { useSession } from '../../stores/session';

function GoalRing({ value }: { value: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" className="-rotate-90">
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-sis-100)" strokeWidth="8" />
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke={v >= 1 ? 'var(--color-bal-500)' : 'var(--color-turkuaz-500)'}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - v)}
        style={{ transition: 'stroke-dashoffset .8s var(--ease-out)' }}
      />
    </svg>
  );
}

export function DailyGoalCard() {
  const profile = useSession((s) => s.profile)!;
  const snapshot = useSession((s) => s.snapshot);
  const now = useNow();
  const xp = snapshot && snapshot.stats.daily.day === dayKey(now) ? snapshot.stats.daily.xp : 0;
  const goal = profile.dailyGoalXp;
  return (
    <section className="card-lip flex items-center gap-4 p-4" aria-label="Günlük hedef">
      <GoalRing value={xp / goal} />
      <div>
        <h3 className="font-display text-lg font-bold">Günlük hedef</h3>
        <p className="text-sis-700">
          {Math.min(xp, goal)}/{goal} XP {xp >= goal ? 'tamam' : ''}
        </p>
      </div>
    </section>
  );
}

export function RightRail({ course }: { course: Course | null }) {
  const profile = useSession((s) => s.profile)!;
  const snapshot = useSession((s) => s.snapshot);
  const now = useNow();
  const [board, setBoard] = useState<LeagueBoard | null>(null);

  useEffect(() => {
    if (!snapshot) return;
    void leagueService.getBoard(profile, snapshot, new Date()).then(setBoard);
  }, [profile, snapshot]);

  const tip = useMemo(() => {
    const notes = course?.units.flatMap((u) => u.guide.filter((g) => g.noteTr)) ?? [];
    if (!notes.length) return null;
    return notes[hashString(dayKey(new Date())) % notes.length];
  }, [course]);

  if (!snapshot) return null;
  const status = streakStatus(snapshot.stats.streak, now);
  const streak = visibleStreak(snapshot.stats.streak, dayKey(now));
  const me = board?.rows.find((r) => r.isYou);

  return (
    <aside className="hidden w-[320px] shrink-0 flex-col gap-4 xl:flex" aria-label="Özet">
      <DailyGoalCard />
      <section className="card-lip flex items-center gap-4 p-4" aria-label="Seri">
        <TeaGlass state={teaStateFor(status)} steaming={status === 'done-today'} size={40} />
        <div>
          <h3 className="font-display text-lg font-bold">{streak} günlük seri</h3>
          <p className="text-sis-700">
            {status === 'done-today' ? 'Bugünkü çayın demlendi.' : status === 'at-risk' ? 'Çayın soğuyor.' : 'Bugün bir ders bitir.'}
          </p>
        </div>
      </section>
      {board && me && (
        <section className="card-lip p-4" aria-label="Lig">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-bold">{board.tier} ligi</h3>
            <Link to="/lig" className="font-display text-sm font-bold text-turkuaz-700 hover:underline">
              Lige git
            </Link>
          </div>
          <p className="mt-1 text-sis-700">
            Bu hafta {me.rank}. sıradasın, {me.xp} XP. {me.zone === 'up' ? 'Yükselme bölgesindesin.' : 'İlk 7 bir üst lige çıkar.'}
          </p>
        </section>
      )}
      {tip && (
        <section className="rounded-[20px] bg-bal-50 p-4" aria-label="Bruno'nun ipucu">
          <h3 className="font-display text-lg font-bold text-bal-900">Bruno'nun ipucu</h3>
          <p lang="en" className="mt-1 font-semibold text-ink">
            {tip.en}
          </p>
          <p className="mt-1 text-bal-900">{tip.noteTr}</p>
        </section>
      )}
    </aside>
  );
}
