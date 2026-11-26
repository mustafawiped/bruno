import { Link, Outlet, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { HexagonIcon, IdentificationBadgeIcon, TrophyIcon } from '@phosphor-icons/react';
import type { ComponentType } from 'react';
import { StatsBar } from '../components/stats/StatsBar';
import { ProfessionSwitcher } from '../components/ProfessionSwitcher';
import { BrunoMark, Wordmark } from '../mascot/BrunoMark';
import { springs } from '../design/motion';
import { cx } from '../lib/cx';

interface NavItem {
  to: string;
  label: string;
  Icon: ComponentType<{ size?: number; weight?: 'bold' | 'fill' | 'regular' }> | 'bruno';
}

const NAV: NavItem[] = [
  { to: '/ogren', label: 'Öğren', Icon: HexagonIcon },
  { to: '/bruno', label: 'Bruno', Icon: 'bruno' },
  { to: '/lig', label: 'Lig', Icon: TrophyIcon },
  { to: '/profil', label: 'Profil', Icon: IdentificationBadgeIcon },
];

function NavIcon({ item, active, size }: { item: NavItem; active: boolean; size: number }) {
  if (item.Icon === 'bruno') return <BrunoMark size={size} />;
  const { Icon } = item;
  return <Icon size={size} weight={active ? 'fill' : 'bold'} />;
}

export function AppShell() {
  const { pathname } = useLocation();
  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <div className="min-h-dvh bg-white lg:pl-[248px]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2">
        İçeriğe geç
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r-2 border-sis-100 bg-white px-4 py-6 lg:flex">
        <Link to="/ogren" className="mb-8 flex items-center gap-2 px-3" aria-label="Bruno ana sayfa">
          <BrunoMark size={38} />
          <Wordmark className="text-[30px] leading-none" />
        </Link>
        <nav aria-label="Ana menü" className="flex flex-col gap-1.5">
          {NAV.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'relative flex min-h-12 items-center gap-3 rounded-2xl px-4 font-display text-[17px] font-bold transition-colors',
                  active ? 'text-turkuaz-900' : 'text-sis-700 hover:bg-sis-50',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="side-active"
                    transition={springs.layout}
                    className="absolute inset-0 rounded-2xl border-2 border-turkuaz-300 bg-turkuaz-50"
                  />
                )}
                <span className="relative flex w-7 justify-center">
                  <NavIcon item={item} active={active} size={26} />
                </span>
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto">
          <ProfessionSwitcher variant="card" />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b-2 border-sis-100 bg-white px-3 py-2 lg:hidden">
        <ProfessionSwitcher variant="bar" />
        <StatsBar />
      </header>

      {/* Desktop stats row */}
      <div className="hidden justify-end px-8 pt-5 lg:flex">
        <StatsBar />
      </div>

      <motion.main
        id="main"
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
        className="pb-[104px] lg:pb-14"
      >
        <Outlet />
      </motion.main>

      {/* Mobile bottom tabs */}
      <nav aria-label="Ana menü" className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t-2 border-sis-100 bg-white pt-1.5 lg:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map((item) => {
            const active = isActive(item.to);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'relative flex min-h-14 flex-col items-center justify-center gap-0.5 font-display text-[13px] font-bold',
                    active ? 'text-turkuaz-700' : 'text-sis-500',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="tab-active"
                      transition={springs.layout}
                      className="absolute -top-1.5 h-1 w-10 rounded-full bg-turkuaz-500"
                    />
                  )}
                  <NavIcon item={item} active={active} size={26} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
