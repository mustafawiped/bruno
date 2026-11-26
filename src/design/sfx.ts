/**
 * Short synthesized sound effects (spec §7.5). No audio files: Web Audio oscillators only.
 * Every call is a no-op when sound is disabled or Web Audio is unavailable.
 */
export type SfxName = 'ok' | 'bad' | 'pop' | 'win' | 'fill' | 'tap';

let ctx: AudioContext | null = null;
let enabled = true;

export function setSfxEnabled(value: boolean): void {
  enabled = value;
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'triangle', gain = 0.16) {
  const c = audio();
  if (!c) return;
  const osc = c.createOscillator();
  const vol = c.createGain();
  const t = c.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(vol).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const recipes: Record<SfxName, () => void> = {
  ok: () => {
    tone(784, 0, 0.18);
    tone(1175, 0.09, 0.34);
  },
  bad: () => {
    tone(233, 0, 0.2, 'square', 0.05);
    tone(196, 0.1, 0.3, 'square', 0.045);
  },
  pop: () => tone(880, 0, 0.07, 'sine', 0.1),
  tap: () => tone(620, 0, 0.05, 'sine', 0.06),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.28, 'triangle', 0.14)),
  fill: () => {
    tone(392, 0, 0.5, 'sine', 0.08);
    tone(523, 0.3, 0.5, 'sine', 0.08);
  },
};

export function playSfx(name: SfxName): void {
  if (!enabled) return;
  try {
    recipes[name]();
  } catch {
    /* audio is decoration; never break the UI */
  }
}
