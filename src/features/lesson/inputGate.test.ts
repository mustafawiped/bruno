import { describe, expect, it } from 'vitest';
import { createInputGate } from './inputGate';

describe('createInputGate', () => {
  it('lets the first press through and swallows a second press within the hold', () => {
    let t = 1000;
    const gate = createInputGate(500, () => t);
    expect(gate.tryPass()).toBe(true);
    t += 150;
    expect(gate.tryPass()).toBe(false);
    t += 400;
    expect(gate.tryPass()).toBe(true);
  });

  it('does not extend the hold when it swallows a press', () => {
    let t = 0;
    const gate = createInputGate(500, () => t);
    gate.tryPass();
    t = 400;
    gate.tryPass();
    t = 520;
    expect(gate.tryPass()).toBe(true);
  });

  it('starts a hold when an exercise advances by itself', () => {
    let t = 0;
    const gate = createInputGate(500, () => t);
    gate.hold();
    t = 100;
    expect(gate.tryPass()).toBe(false);
  });
});
