/**
 * Browser speech recognition. In Chrome audio goes to Google's servers, so callers must have
 * the user's consent first (spec §9.4 "Mikrofon ve gizlilik").
 */

interface RecognitionResultLike {
  0: { transcript: string; confidence: number };
}
interface RecognitionEventLike {
  results: ArrayLike<RecognitionResultLike>;
}
interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
type RecognitionCtor = new () => RecognitionLike;

function ctor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function sttSupported(): boolean {
  return ctor() !== null;
}

export type SttError = 'unsupported' | 'denied' | 'no-speech' | 'failed' | 'aborted';
export type RecognizeResult = { transcript: string } | { error: SttError };

/** Prefer `useRecorder`, which stops the microphone when the learner moves on. */
export function recognizeOnce(signal?: AbortSignal): Promise<RecognizeResult> {
  const Ctor = ctor();
  if (!Ctor) return Promise.resolve({ error: 'unsupported' });
  return new Promise((resolve) => {
    const rec = new Ctor();
    let settled = false;
    const finish = (v: RecognizeResult) => {
      if (settled) return;
      settled = true;
      resolve(v);
    };
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => finish({ transcript: e.results[0]?.[0]?.transcript ?? '' });
    rec.onerror = (e) =>
      finish({ error: e.error === 'not-allowed' ? 'denied' : e.error === 'no-speech' ? 'no-speech' : 'failed' });
    rec.onend = () => finish({ error: 'no-speech' });
    signal?.addEventListener('abort', () => {
      rec.abort();
      finish({ error: 'aborted' });
    });
    try {
      rec.start();
    } catch {
      finish({ error: 'failed' });
    }
  });
}
