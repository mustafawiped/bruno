import { memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { OutfitId } from '../content/types';
import { springs } from '../design/motion';
import { cx } from '../lib/cx';
import { OPEN_EYE_MOODS, type BrunoMood } from './moods';
import { OUTFITS } from './outfits';

export interface BrunoMascotProps {
  mood?: BrunoMood;
  /** Bump to replay the same mood (e.g. two correct answers in a row). */
  nonce?: number;
  outfit?: OutfitId;
  /** Pupils follow the pointer (landing hero, onboarding). */
  trackPointer?: boolean;
  /** No idle loop, blinking or twitching (grids, small icons). */
  still?: boolean;
  className?: string;
  /** Accessible name; without it the drawing is decorative. */
  label?: string;
}

function OutfitLayer({ id, outfit, children }: { id: string; outfit: OutfitId; children?: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {children ? (
        <motion.g
          key={`${id}-${outfit}`}
          initial={{ opacity: 0, scale: 0.45 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.45 }}
          transition={springs.bouncy}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          {children}
        </motion.g>
      ) : null}
    </AnimatePresence>
  );
}

const SPARKS = [
  'M30 64 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 Z',
  'M206 98 l2.2 -6.5 l2.2 6.5 l6.5 2.2 l-6.5 2.2 l-2.2 6.5 l-2.2 -6.5 l-6.5 -2.2 Z',
  'M198 30 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 Z',
];
const PUFFS: Array<[number, number, number]> = [
  [120, 40, 9],
  [190, 80, 8],
  [206, 160, 9],
  [172, 236, 8],
  [68, 236, 8],
  [34, 160, 9],
  [50, 80, 8],
];

export const BrunoMascot = memo(function BrunoMascot({
  mood = 'idle',
  nonce = 0,
  outfit = 'none',
  trackPointer = false,
  still = false,
  className,
  label,
}: BrunoMascotProps) {
  const ref = useRef<SVGSVGElement>(null);
  const moodRef = useRef(mood);
  const lastNonce = useRef(nonce);
  const prevOutfit = useRef(outfit);
  const reduce = useReducedMotion();
  const [puff, setPuff] = useState(false);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  // Replaying the same mood: flip to a neutral value for one style pass so CSS animations restart.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || lastNonce.current === nonce) return;
    lastNonce.current = nonce;
    el.dataset.mood = 'reset';
    void el.getBoundingClientRect();
    el.dataset.mood = mood;
  }, [nonce, mood]);

  useEffect(() => {
    if (prevOutfit.current === outfit) return;
    prevOutfit.current = outfit;
    setPuff(true);
    const t = window.setTimeout(() => setPuff(false), 650);
    return () => window.clearTimeout(t);
  }, [outfit]);

  // Idle life: random blinks and ear twitches.
  useEffect(() => {
    const el = ref.current;
    if (!el || still || reduce) return;
    let alive = true;
    let blinkTimer = 0;
    let twitchTimer = 0;
    const blink = () => {
      blinkTimer = window.setTimeout(() => {
        if (!alive) return;
        if (!document.hidden && OPEN_EYE_MOODS.has(moodRef.current)) {
          el.classList.add('is-blink');
          window.setTimeout(() => el.classList.remove('is-blink'), 140);
        }
        blink();
      }, 1800 + Math.random() * 4200);
    };
    const twitch = () => {
      twitchTimer = window.setTimeout(() => {
        if (!alive) return;
        if (!document.hidden && moodRef.current === 'idle') {
          const c = Math.random() < 0.5 ? 'twitch-l' : 'twitch-r';
          el.classList.add(c);
          window.setTimeout(() => el.classList.remove(c), 520);
        }
        twitch();
      }, 5000 + Math.random() * 7000);
    };
    blink();
    twitch();
    return () => {
      alive = false;
      window.clearTimeout(blinkTimer);
      window.clearTimeout(twitchTimer);
    };
  }, [still, reduce]);

  // Pause CSS loops while off-screen (performance budget, spec §14.4).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle('is-paused', !entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !trackPointer || reduce) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const s = r.width / 240;
        const dx = e.clientX - (r.left + 120 * s);
        const dy = e.clientY - (r.top + 96 * s);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 260);
        el.style.setProperty('--px', `${((dx / d) * 3.6 * k).toFixed(2)}px`);
        el.style.setProperty('--py', `${((dy / d) * 3.4 * k).toFixed(2)}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [trackPointer, reduce]);

  const parts = OUTFITS[outfit];

  return (
    <svg
      ref={ref}
      className={cx('bruno', still && 'is-still', puff && 'is-puff', className)}
      viewBox="0 0 240 260"
      data-mood={mood}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <ellipse className="b-shadow" cx="120" cy="251" rx="60" ry="7" />
      <g className="b-fig">
        <ellipse cx="93" cy="239" rx="22" ry="11.5" fill="#96592A" />
        <ellipse cx="147" cy="239" rx="22" ry="11.5" fill="#96592A" />
        <ellipse cx="120" cy="196" rx="58" ry="48" fill="#B8743A" />
        <ellipse cx="120" cy="206" rx="35" ry="29" fill="#F3D5AC" />
        <OutfitLayer id="body" outfit={outfit}>
          {parts.body}
        </OutfitLayer>

        <g className="b-head">
          <g className="b-ear b-ear-l">
            <circle cx="64" cy="54" r="24" fill="#B8743A" />
            <circle cx="64" cy="54" r="13" fill="#E39A72" />
          </g>
          <g className="b-ear b-ear-r">
            <circle cx="176" cy="54" r="24" fill="#B8743A" />
            <circle cx="176" cy="54" r="13" fill="#E39A72" />
          </g>
          <ellipse cx="120" cy="104" rx="74" ry="64" fill="#B8743A" />
          <ellipse cx="120" cy="131" rx="38" ry="28" fill="#F3D5AC" />
          <ellipse className="b-cheek" cx="74" cy="125" rx="11" ry="7" />
          <ellipse className="b-cheek" cx="166" cy="125" rx="11" ry="7" />
          <g className="b-eye b-eye-l">
            <g className="b-eye-open">
              <g className="b-pupil">
                <ellipse cx="92" cy="96" rx="9.5" ry="11.5" fill="#2B1A12" />
                <circle cx="95.5" cy="91.5" r="3.4" fill="#fff" />
              </g>
            </g>
            <path className="b-eye-alt b-eye-happy" d="M82 100 Q92 86 102 100" />
            <path className="b-eye-alt b-eye-closed" d="M82 96 Q92 104 102 96" />
            <path className="b-eye-alt b-eye-squeeze" d="M84 90 L100 97 L84 104" />
          </g>
          <g className="b-eye b-eye-r">
            <g className="b-eye-open">
              <g className="b-pupil">
                <ellipse cx="148" cy="96" rx="9.5" ry="11.5" fill="#2B1A12" />
                <circle cx="151.5" cy="91.5" r="3.4" fill="#fff" />
              </g>
            </g>
            <path className="b-eye-alt b-eye-happy" d="M138 100 Q148 86 158 100" />
            <path className="b-eye-alt b-eye-closed" d="M138 96 Q148 104 158 96" />
            <path className="b-eye-alt b-eye-squeeze" d="M156 90 L140 97 L156 104" />
          </g>
          <path className="b-brow b-brow-l" d="M80 76 Q91 69 103 74" />
          <path className="b-brow b-brow-r" d="M137 74 Q149 69 160 76" />
          <ellipse cx="120" cy="117" rx="12.5" ry="9" fill="#2B1A12" />
          <ellipse cx="115.5" cy="113.5" rx="4" ry="2.3" fill="#fff" opacity=".35" />
          <path className="b-mline" d="M120 125 V130" />
          <g className="b-mouth">
            <path className="m m-smile" d="M106 129 Q113 139 120 130 Q127 139 134 129" />
            <g className="m m-open">
              <path d="M104 130 Q120 133 136 130 Q134 152 120 153 Q106 152 104 130 Z" fill="#2B1A12" />
              <path d="M110 144 Q120 138 130 144 Q127 152 120 152 Q113 152 110 144 Z" fill="#FF7E6B" />
            </g>
            <ellipse className="m m-o" cx="120" cy="138" rx="6.5" ry="8" fill="#2B1A12" />
            <path className="m m-wobble" d="M105 138 Q112.5 132 120 138 Q127.5 144 135 138" />
            <path className="m m-flat" d="M110 137 Q121 134 131 138" />
          </g>
          <OutfitLayer id="head" outfit={outfit}>
            {parts.head}
          </OutfitLayer>
        </g>

        <g className="b-arm b-arm-l">
          <g transform="rotate(14 76 170)">
            <rect x="62" y="164" width="28" height="58" rx="14" fill="#A9682F" />
            <OutfitLayer id="sleeve-l" outfit={outfit}>
              {parts.sleeve?.(76)}
            </OutfitLayer>
            <OutfitLayer id="prop-l" outfit={outfit}>
              {parts.propL}
            </OutfitLayer>
          </g>
        </g>
        <g className="b-arm b-arm-r">
          <g transform="rotate(-14 164 170)">
            <rect x="150" y="164" width="28" height="58" rx="14" fill="#A9682F" />
            <OutfitLayer id="sleeve-r" outfit={outfit}>
              {parts.sleeve?.(164)}
            </OutfitLayer>
            <OutfitLayer id="prop-r" outfit={outfit}>
              {parts.propR}
            </OutfitLayer>
          </g>
        </g>

        <g className="fx fx-think">
          <circle cx="186" cy="56" r="4.5" />
          <circle cx="199" cy="40" r="6.5" />
          <circle cx="216" cy="22" r="9" />
        </g>
        <g className="fx fx-zzz">
          <text x="182" y="50">
            z
          </text>
          <text x="197" y="34">
            z
          </text>
          <text x="213" y="18">
            Z
          </text>
        </g>
        <path className="fx fx-sweat" d="M186 62 Q193 74 186 80 Q179 74 186 62 Z" />
        <g className="fx fx-spark">
          {SPARKS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g className="fx fx-puff">
          {PUFFS.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
      </g>
    </svg>
  );
});
