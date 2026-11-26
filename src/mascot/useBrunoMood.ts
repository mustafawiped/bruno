import { useCallback, useEffect, useRef, useState } from 'react';
import { ONE_SHOT_MS, type BrunoMood } from './moods';
import { initialMoodState, nextMood } from './moodState';

/** Mood controller: one-shot moods fall back to idle; `nonce` replays a repeated mood. */
export function useBrunoMood(initial: BrunoMood = 'idle') {
  const [state, setState] = useState(() => initialMoodState(initial));
  const timer = useRef(0);

  const play = useCallback((mood: BrunoMood, opts?: { hold?: boolean }) => {
    const hold = Boolean(opts?.hold);
    // Only a one-shot mood has a pending timer, and replaying the same staying mood is a no-op,
    // so clearing here never cancels a return to idle that should still happen.
    window.clearTimeout(timer.current);
    setState((s) => nextMood(s, mood, hold));
    const ms = ONE_SHOT_MS[mood];
    if (ms && !hold) {
      timer.current = window.setTimeout(() => setState((s) => nextMood(s, 'idle', false)), ms);
    }
  }, []);

  // A one-shot initial mood (e.g. 'wave' on arrival) also returns to idle.
  useEffect(() => {
    const ms = ONE_SHOT_MS[initial];
    if (ms) timer.current = window.setTimeout(() => setState((s) => nextMood(s, 'idle', false)), ms);
    return () => window.clearTimeout(timer.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { mood: state.mood, nonce: state.nonce, play };
}
