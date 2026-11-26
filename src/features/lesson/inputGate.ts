/**
 * Swallows a repeated press (spec review focus 5). After a check, skip or continue, the footer
 * already shows the next step's buttons while the old exercise is still leaving, so the second
 * click of a double-click would land on "Atla" or skip the feedback. One transition per hold.
 */
export interface InputGate {
  /** Claims the gate for one transition; false while the previous one is still settling. */
  tryPass(): boolean;
  /** Starts a hold without a press, e.g. when an exercise advanced by itself. */
  hold(): void;
}

export const INPUT_HOLD_MS = 500;

export function createInputGate(holdMs: number = INPUT_HOLD_MS, now: () => number = () => performance.now()): InputGate {
  let until = Number.NEGATIVE_INFINITY;
  return {
    tryPass() {
      const t = now();
      if (t < until) return false;
      until = t + holdMs;
      return true;
    },
    hold() {
      until = now() + holdMs;
    },
  };
}
