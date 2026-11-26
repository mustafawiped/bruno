import confetti from 'canvas-confetti';

const COLORS = ['#1CC8B4', '#FFB627', '#FF5A4E', '#72DFCF', '#FFCF5C'];

/** One celebratory burst (spec §11: single burst, ≤ 80 particles on phones, none with reduced motion). */
export function fireConfetti(from?: Element | null): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const small = window.innerWidth < 640;
  let origin = { x: 0.5, y: 0.35 };
  if (from) {
    const r = from.getBoundingClientRect();
    origin = { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height * 0.35) / window.innerHeight };
  }
  void confetti({
    particleCount: small ? 70 : 110,
    spread: 80,
    startVelocity: small ? 34 : 42,
    ticks: 180,
    scalar: 0.9,
    origin,
    colors: COLORS,
    disableForReducedMotion: true,
  });
}
