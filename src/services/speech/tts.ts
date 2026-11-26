/**
 * Browser text-to-speech for English content (Phase 2 may switch to a server voice).
 * Speech synthesis alone is not enough: a device may only have Turkish voices, and Chrome
 * loads its voice list late (`voiceschanged`). Listening needs an English voice.
 */

export interface VoiceLike {
  lang: string;
  name: string;
}

export interface SynthLike {
  getVoices(): readonly VoiceLike[];
  addEventListener(type: 'voiceschanged', handler: () => void): void;
}

/** `pending`: the voice list has not loaded yet. `unavailable`: no English voice on this device. */
export type TtsStatus = 'pending' | 'ready' | 'unavailable';

/** After this long an empty voice list means the device has none. */
const VOICE_GRACE_MS = 1500;

export function pickEnglishVoice<V extends VoiceLike>(voices: readonly V[]): V | undefined {
  return (
    voices.find((v) => /^en[-_]US/i.test(v.lang) && /natural|google|samantha|aria|jenny/i.test(v.name)) ??
    voices.find((v) => /^en[-_](US|GB)/i.test(v.lang)) ??
    voices.find((v) => /^en([-_]|$)/i.test(v.lang))
  );
}

export function ttsStatus(p: { synth: boolean; voices: readonly VoiceLike[]; settled: boolean }): TtsStatus {
  if (!p.synth) return 'unavailable';
  if (pickEnglishVoice(p.voices)) return 'ready';
  return p.voices.length > 0 || p.settled ? 'unavailable' : 'pending';
}

/** Tracks the voice list: re-checked on `voiceschanged`, settled after a grace period. */
export function createVoiceWatch(
  s: SynthLike | null,
  graceMs: number,
  schedule: (cb: () => void, ms: number) => unknown = (cb, ms) => setTimeout(cb, ms),
) {
  let settled = false;
  let started = false;
  const listeners = new Set<() => void>();
  const settle = () => {
    settled = true;
    listeners.forEach((l) => l());
  };
  return {
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      if (!started && s) {
        started = true;
        s.addEventListener('voiceschanged', settle);
        schedule(settle, graceMs);
      }
      return () => {
        listeners.delete(listener);
      };
    },
    status(): TtsStatus {
      return ttsStatus({ synth: s !== null, voices: s?.getVoices() ?? [], settled });
    },
  };
}

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

function synthLike(s: SpeechSynthesis | null): SynthLike | null {
  if (!s) return null;
  return {
    getVoices: () => s.getVoices(),
    addEventListener: (type, handler) => {
      if (typeof s.addEventListener === 'function') s.addEventListener(type, handler);
      else s.onvoiceschanged = handler;
    },
  };
}

export const voiceWatch = createVoiceWatch(synthLike(synth()), VOICE_GRACE_MS);

export const tts = {
  status(): TtsStatus {
    return voiceWatch.status();
  },

  /** Resolves when speech ends (or fails). Never throws; stays silent without an English voice. */
  speak(text: string, opts: { rate?: number } = {}): Promise<void> {
    const s = synth();
    if (!s || voiceWatch.status() === 'unavailable') return Promise.resolve();
    return new Promise((resolve) => {
      try {
        s.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = opts.rate ?? 0.95;
        const voice = pickEnglishVoice(s.getVoices());
        if (voice) u.voice = voice;
        u.onend = () => resolve();
        u.onerror = () => resolve();
        s.speak(u);
        window.setTimeout(resolve, Math.max(4000, text.length * 120));
      } catch {
        resolve();
      }
    });
  },

  cancel(): void {
    try {
      synth()?.cancel();
    } catch {
      /* ignore */
    }
  },
};
