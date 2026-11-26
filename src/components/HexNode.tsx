import { useId } from 'react';
import type { NodeState } from '../lib/path';

const HEX = 'M40 4 L76 25 L76 67 L40 88 L4 67 L4 25 Z';

/** Honeycomb path cell (spec §8 HexNode). `filling` plays the honey rise; `pop` the completion bounce. */
export function HexNode({
  state,
  kind = 'lesson',
  filling = false,
  pop = false,
  size = 80,
}: {
  state: NodeState;
  kind?: 'lesson' | 'scenario';
  filling?: boolean;
  pop?: boolean;
  size?: number;
}) {
  const clip = useId().replace(/:/g, '');
  return (
    <svg
      className="hex"
      viewBox="0 0 80 100"
      width={size}
      height={(size * 100) / 80}
      data-state={state}
      data-filling={filling ? '' : undefined}
      data-pop={pop ? '' : undefined}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`hc-${clip}`}>
          <path d={HEX} />
        </clipPath>
      </defs>
      <path className="ring" d={HEX} />
      <path className="lip" d={HEX} transform="translate(0 6)" />
      <g className="hex-in">
        <path className="face" d={HEX} />
        <g clipPath={`url(#hc-${clip})`}>
          <g className="rise">
            <g className="wx">
              <path
                className="honey"
                d="M-80 0 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V130 H-80 Z"
              />
            </g>
          </g>
        </g>
        <path className="ic i-done" d="M26 47 L36 57 L55 37" fill="none" stroke="#0E2F35" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        {kind === 'lesson' ? (
          <path
            className="ic i-current"
            d="M40 29 l5.3 10.8 11.9 1.7 -8.6 8.4 2 11.8 -10.6 -5.6 -10.6 5.6 2 -11.8 -8.6 -8.4 11.9 -1.7 Z"
            fill="#0E2F35"
            stroke="#0E2F35"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        ) : (
          <g className="ic i-current" fill="#0E2F35">
            <path d="M22 32 h36 a6 6 0 0 1 6 6 v14 a6 6 0 0 1 -6 6 h-18 l-9 8 v-8 h-9 a6 6 0 0 1 -6 -6 v-14 a6 6 0 0 1 6 -6 z" />
            <circle cx="31" cy="45" r="3" fill="#1CC8B4" />
            <circle cx="40" cy="45" r="3" fill="#1CC8B4" />
            <circle cx="49" cy="45" r="3" fill="#1CC8B4" />
          </g>
        )}
        <g className="ic i-locked">
          <path d="M33 45 V40 a7 7 0 0 1 14 0 V45" fill="none" stroke="#B3C8C4" strokeWidth="4.5" />
          <rect x="28.5" y="44" width="23" height="18" rx="5" fill="#B3C8C4" />
        </g>
      </g>
    </svg>
  );
}
