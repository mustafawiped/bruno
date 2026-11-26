import { Fragment, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { LinkButton } from '../../components/Button3D';
import { springs } from '../../design/motion';
import { formatDuration, useNow } from '../../hooks/useNow';
import { cx } from '../../lib/cx';
import { DEMOTE, GROUP_SIZE, LEAGUE_TIERS, PROMOTE } from '../../lib/league';
import { hashString } from '../../lib/random';
import { professionMeta } from '../../content/professions';
import { leagueService, type LeagueBoard } from '../../services/league/leagueService';
import { useSession } from '../../stores/session';

const AVATAR_TONES = ['bg-turkuaz-100 text-turkuaz-900', 'bg-bal-100 text-bal-900', 'bg-mercan-100 text-mercan-900', 'bg-sis-100 text-sis-700'];

function TierHex({ index, current, name }: { index: number; current: number; name: string }) {
  const reached = index <= current;
  const active = index === current;
  return (
    <div className="flex flex-col items-center gap-1">
      <motion.svg
        viewBox="0 0 80 100"
        className={active ? 'h-16 w-14' : 'h-11 w-10'}
        initial={active ? { scale: 0.6, rotate: -8 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={springs.bouncy}
        aria-hidden="true"
      >
        <path d="M40 10 L76 31 L76 73 L40 94 L4 73 L4 31 Z" fill={reached ? '#E89B0C' : '#D1E0DD'} stroke={reached ? '#E89B0C' : '#D1E0DD'} strokeWidth="8" strokeLinejoin="round" />
        <path d="M40 4 L76 25 L76 67 L40 88 L4 67 L4 25 Z" fill={reached ? '#FFB627' : '#E4EEEC'} stroke={reached ? '#FFB627' : '#E4EEEC'} strokeWidth="8" strokeLinejoin="round" />
        <text x="40" y="56" textAnchor="middle" fontSize="26" fontWeight="800" fontFamily="var(--font-display)" fill={reached ? '#5A3B00' : '#5A7471'}>
          {index + 1}
        </text>
      </motion.svg>
      <span className={cx('font-display text-[13px] font-bold', active ? 'text-ink' : 'text-sis-500')}>{name}</span>
    </div>
  );
}

export function LeaguePage() {
  const profile = useSession((s) => s.profile)!;
  const snapshot = useSession((s) => s.snapshot);
  const now = useNow();
  const [board, setBoard] = useState<LeagueBoard | null>(null);
  const meRow = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!snapshot) return;
    void leagueService.getBoard(profile, snapshot, new Date()).then(setBoard);
  }, [profile, snapshot]);

  useEffect(() => {
    if (board) window.setTimeout(() => meRow.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 400);
  }, [board]);

  const weekly = snapshot?.stats.weekly.xp ?? 0;
  const msLeft = board ? board.msLeft - (now.getTime() - Date.now()) : 0;

  return (
    <div className="mx-auto max-w-[720px] px-4 pt-4 sm:px-6 lg:pt-2">
      {board && (
        <>
          <div className="flex items-end justify-center gap-2 sm:gap-4" aria-label="Lig kademeleri">
            {LEAGUE_TIERS.map((t, i) => (
              <TierHex key={t} index={i} current={board.tierIndex} name={t} />
            ))}
          </div>
          <h1 className="mt-4 text-center font-display text-[32px] font-extrabold">{board.tier} ligi</h1>
          <p className="text-center text-sis-700">
            {professionMeta(profile.professionId).nameTr} meslektaşlarınla haftalık XP yarışı. İlk {PROMOTE} bir üst lige çıkar, son {DEMOTE} düşer.
          </p>
          <p className="mt-1 text-center font-display font-bold text-bal-700">Hafta bitimine {formatDuration(Math.max(0, msLeft))}</p>

          {weekly === 0 && (
            <div className="mt-6 flex flex-col items-center rounded-[20px] bg-bal-50 p-5 text-center">
              <p className="font-display text-lg font-bold text-bal-900">Bu hafta bir ders bitir, lige katıl</p>
              <p className="mt-1 text-bal-900">Kazandığın her XP sıralamada seni yukarı taşır.</p>
              <LinkButton to="/ogren" className="mt-4" size="sm">
                Derse başla
              </LinkButton>
            </div>
          )}

          <ol className="mt-6 overflow-hidden rounded-[20px] border-2 border-sis-200" aria-label="Sıralama">
            {board.rows.map((r) => (
              <Fragment key={r.id}>
                {r.rank === PROMOTE + 1 && (
                  <li className="border-y-2 border-turkuaz-100 bg-turkuaz-50 px-4 py-1.5 text-center font-display text-sm font-bold text-turkuaz-700">
                    Yükselme bölgesi
                  </li>
                )}
                {r.rank === GROUP_SIZE - DEMOTE + 1 && (
                  <li className="border-y-2 border-mercan-100 bg-mercan-50 px-4 py-1.5 text-center font-display text-sm font-bold text-mercan-700">
                    Düşme bölgesi
                  </li>
                )}
                <li
                  ref={r.isYou ? meRow : undefined}
                  className={cx(
                    'flex items-center gap-3 px-4 py-2.5',
                    r.isYou ? 'bg-turkuaz-50 outline outline-2 -outline-offset-2 outline-turkuaz-300' : 'border-b border-sis-100 last:border-b-0',
                  )}
                  aria-current={r.isYou ? 'true' : undefined}
                >
                  <span
                    className={cx(
                      'w-7 text-center font-display text-lg font-extrabold',
                      r.zone === 'up' ? 'text-turkuaz-700' : r.zone === 'down' ? 'text-mercan-700' : 'text-sis-500',
                    )}
                  >
                    {r.rank}
                  </span>
                  <span
                    className={cx(
                      'grid h-10 w-10 shrink-0 place-items-center rounded-full font-display font-extrabold',
                      r.isYou ? 'bg-bal-500 text-ink' : AVATAR_TONES[hashString(r.name) % AVATAR_TONES.length],
                    )}
                    aria-hidden="true"
                  >
                    {r.initials}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{r.isYou ? `${r.name} (sen)` : r.name}</span>
                  <span className="shrink-0 font-display font-bold text-sis-700">{r.xp} XP</span>
                </li>
              </Fragment>
            ))}
          </ol>
          <p className="mt-3 pb-4 text-center text-sm text-sis-700">Bu önizlemede rakipler örnek verilerdir; gerçek lig hesaplarla birlikte gelecek.</p>
        </>
      )}
    </div>
  );
}
