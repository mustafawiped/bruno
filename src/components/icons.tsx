/** Brand icons (spec §8 StatPill): Turkish tea glass, honey drop, heart, plus small UI glyphs. */
import type { ReactNode } from 'react';

export type TeaState = 'hot' | 'cold' | 'none';

export function TeaGlass({ state = 'hot', steaming = false, size = 28 }: { state?: TeaState; steaming?: boolean; size?: number }) {
  const cold = state !== 'hot';
  return (
    <svg viewBox="0 0 32 40" width={size} height={(size * 40) / 32} aria-hidden="true" style={{ overflow: 'visible' }}>
      <g className="tea-steam" data-on={steaming && !cold ? '' : undefined}>
        <path d="M12 7 q-2 -3 0 -6" />
        <path d="M16 7 q2 -3 0 -6" />
        <path d="M20 7 q-2 -3 0 -6" />
      </g>
      <path
        d="M8 9 C8 15 12 18 12 22 C12 26 9 28.5 9 32 Q9 35 12 35 L20 35 Q23 35 23 32 C23 28.5 20 26 20 22 C20 18 24 15 24 9 Z"
        fill="#fff"
        stroke={cold ? '#B3C8C4' : '#0E2F35'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M10.2 13 C11 16 13.4 18.6 13.4 22 C13.4 26 10.6 28.4 10.6 31.6 Q10.6 33.4 12.6 33.4 L19.4 33.4 Q21.4 33.4 21.4 31.6 C21.4 28.4 18.6 26 18.6 22 C18.6 18.6 21 16 21.8 13 Z"
        fill={state === 'none' ? '#E4EEEC' : cold ? '#9DB5C4' : '#C2410C'}
      />
      <ellipse cx="16" cy="37" rx="12.5" ry="2.8" fill={cold ? '#D1E0DD' : '#1CC8B4'} />
    </svg>
  );
}

export function HoneyDrop({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 40" width={size} height={(size * 40) / 32} aria-hidden="true">
      <path d="M16 5 C16 5 6 17 6 24 a10 10 0 0 0 20 0 C26 17 16 5 16 5 Z" fill="#FFB627" stroke="#E89B0C" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M11 24 a5 5 0 0 0 3 5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

export function Heart({ size = 24, empty = false }: { size?: number; empty?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <path
        d="M16 29 C6 22 3 16.5 3 11.5 C3 7 6.5 4 10.5 4 C13 4 15 5.5 16 7.5 C17 5.5 19 4 21.5 4 C25.5 4 29 7 29 11.5 C29 16.5 26 22 16 29 Z"
        fill={empty ? '#E4EEEC' : '#FF5A4E'}
        stroke={empty ? '#D1E0DD' : '#E23E33'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {!empty && <path d="M8.5 11 q1 -3 4 -3" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".6" />}
    </svg>
  );
}

export function HexBadge({ size = 56, earned, children }: { size?: number; earned: boolean; children?: ReactNode }) {
  return (
    <svg viewBox="0 0 80 92" width={size} height={(size * 92) / 80} aria-hidden="true" style={{ overflow: 'visible' }}>
      <path d="M40 10 L76 31 L76 73 L40 94 L4 73 L4 31 Z" fill={earned ? '#E89B0C' : '#D1E0DD'} stroke={earned ? '#E89B0C' : '#D1E0DD'} strokeWidth="8" strokeLinejoin="round" />
      <path d="M40 4 L76 25 L76 67 L40 88 L4 67 L4 25 Z" fill={earned ? '#FFB627' : '#E4EEEC'} stroke={earned ? '#FFB627' : '#E4EEEC'} strokeWidth="8" strokeLinejoin="round" />
      {children}
    </svg>
  );
}

export function SpeakerIcon({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor" />
      <path d="M16 9 q2 3 0 6 M18.5 6.5 q4.5 5.5 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function TurtleIcon({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <ellipse cx="11" cy="13" rx="7" ry="5" fill="currentColor" />
      <circle cx="19.5" cy="12" r="2.5" fill="currentColor" />
      <path d="M6 17 v2 M10 18 v2 M14 18 v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ size = 22, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M5 12.5 L10 17.5 L19 7.5" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CrossIcon({ size = 22, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M7 7 L17 17 M17 7 L7 17" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
