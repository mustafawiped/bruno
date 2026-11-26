import { describe, expect, it } from 'vitest';
import { initialMoodState, nextMood } from './moodState';

describe('nextMood', () => {
  it('leaves a held mood alone when it is asked for again, so its animation does not restart', () => {
    const listening = nextMood(initialMoodState('idle'), 'listening', true);
    expect(nextMood(listening, 'listening', true)).toBe(listening);
  });

  it('does not restart a looping mood', () => {
    const idle = initialMoodState('idle');
    expect(nextMood(idle, 'idle', false)).toBe(idle);
  });

  it('replays a one-shot mood asked for twice', () => {
    const happy = nextMood(initialMoodState('idle'), 'happy', false);
    const again = nextMood(happy, 'happy', false);
    expect(again.mood).toBe('happy');
    expect(again.nonce).toBe(happy.nonce + 1);
  });

  it('switches to a different mood', () => {
    const listening = nextMood(initialMoodState('idle'), 'listening', true);
    const thinking = nextMood(listening, 'thinking', true);
    expect(thinking.mood).toBe('thinking');
    expect(thinking.nonce).toBe(listening.nonce + 1);
  });

  it('holds a one-shot mood when asked to', () => {
    const celebrating = nextMood(initialMoodState('idle'), 'proud', true);
    expect(nextMood(celebrating, 'proud', true)).toBe(celebrating);
  });
});
