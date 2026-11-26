import type { ExerciseType } from '../../content/types';
import type { EngineState } from './engine';

/**
 * Lesson keyboard rules (spec §9.4: Enter checks / continues). Browsers focus a button when it is
 * clicked, so Enter on a focused answer option must still mean "check" instead of clicking it again.
 */

/** Where focus was when Enter was pressed. */
export type EnterTarget =
  /** An answer control (option, chip, answer box): marked with `data-enter="check"`. */
  | 'answer'
  /** Any other control (speaker, microphone, "Şu an dinleyemiyorum", match card): it keeps Enter. */
  | 'control'
  /** Nothing interactive is focused. */
  | 'none';

export interface EnterContext {
  status: EngineState['status'];
  type: ExerciseType | undefined;
  target: EnterTarget;
  shiftKey: boolean;
  repeat: boolean;
  dialogOpen: boolean;
}

export type EnterIntent = 'check' | 'continue' | 'advance' | 'native' | 'ignore';

export function enterIntent(c: EnterContext): EnterIntent {
  if (c.dialogOpen) return 'native';
  if (c.repeat) return 'ignore';
  if (c.shiftKey || c.target === 'control') return 'native';
  if (c.status === 'feedback') return 'continue';
  if (c.status !== 'answering') return 'ignore';
  if (c.type === 'intro') return 'advance';
  if (c.type === 'match') return 'native';
  return 'check';
}

/** Number keys and Backspace drive the exercise only while nothing else owns the keyboard. */
export function exerciseKeyAllowed(p: { dialogOpen: boolean; typing: boolean; modifier: boolean }): boolean {
  return !p.dialogOpen && !p.typing && !p.modifier;
}

export function isDialogOpen(): boolean {
  return typeof document !== 'undefined' && document.querySelector('[role="dialog"][aria-modal="true"]') !== null;
}

export function enterTargetOf(t: EventTarget | null): EnterTarget {
  if (typeof HTMLElement === 'undefined' || !(t instanceof HTMLElement) || t === document.body) return 'none';
  if (t.closest('[data-enter="check"]')) return 'answer';
  if (t.closest('button, a[href], input, select, textarea, [role="button"]')) return 'control';
  return 'none';
}

export function isTypingTarget(t: EventTarget | null): boolean {
  if (typeof HTMLElement === 'undefined' || !(t instanceof HTMLElement)) return false;
  return t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable;
}
