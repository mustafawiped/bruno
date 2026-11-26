import { describe, expect, it } from 'vitest';
import { enterIntent, exerciseKeyAllowed, type EnterContext } from './keys';

const base: EnterContext = {
  status: 'answering',
  type: 'choice',
  target: 'answer',
  shiftKey: false,
  repeat: false,
  dialogOpen: false,
};

describe('enterIntent', () => {
  it('checks when Enter is pressed on a focused option', () => {
    expect(enterIntent(base)).toBe('check');
  });

  it('checks when nothing is focused', () => {
    expect(enterIntent({ ...base, target: 'none' })).toBe('check');
  });

  it('continues from the feedback sheet', () => {
    expect(enterIntent({ ...base, status: 'feedback' })).toBe('continue');
  });

  it('advances an intro', () => {
    expect(enterIntent({ ...base, type: 'intro', target: 'none' })).toBe('advance');
  });

  it('leaves Enter to other controls, such as a speaker button', () => {
    expect(enterIntent({ ...base, target: 'control' })).toBe('native');
  });

  it('leaves Enter to an open dialog', () => {
    expect(enterIntent({ ...base, dialogOpen: true })).toBe('native');
  });

  it('ignores a held Enter, even on a control', () => {
    expect(enterIntent({ ...base, repeat: true })).toBe('ignore');
    expect(enterIntent({ ...base, status: 'feedback', target: 'control', repeat: true })).toBe('ignore');
  });

  it('keeps Shift+Enter for a line break', () => {
    expect(enterIntent({ ...base, type: 'respond', shiftKey: true })).toBe('native');
  });

  it('does nothing while a check is running', () => {
    expect(enterIntent({ ...base, status: 'checking' })).toBe('ignore');
  });

  it('leaves match cards to the browser', () => {
    expect(enterIntent({ ...base, type: 'match', target: 'none' })).toBe('native');
  });
});

describe('exerciseKeyAllowed', () => {
  it('pauses number keys and Backspace while a dialog is open', () => {
    expect(exerciseKeyAllowed({ dialogOpen: true, typing: false, modifier: false })).toBe(false);
  });

  it('pauses them while the learner is typing or holds a modifier', () => {
    expect(exerciseKeyAllowed({ dialogOpen: false, typing: true, modifier: false })).toBe(false);
    expect(exerciseKeyAllowed({ dialogOpen: false, typing: false, modifier: true })).toBe(false);
  });

  it('allows them otherwise', () => {
    expect(exerciseKeyAllowed({ dialogOpen: false, typing: false, modifier: false })).toBe(true);
  });
});
