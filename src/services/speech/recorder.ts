import { recognizeOnce, type RecognizeResult } from './stt';

/**
 * One microphone recording at a time. Each recording has its own AbortController, so moving on
 * (or leaving the page) stops the microphone, and a transcript that arrives afterwards is dropped
 * instead of landing in the next exercise.
 */
export interface Recorder {
  /** Records once; resolves null when the recording was cancelled or replaced before it finished. */
  record(): Promise<RecognizeResult | null>;
  /** Stops the current recording, if any. */
  cancel(): void;
}

export function createRecorder(
  recognize: (signal: AbortSignal) => Promise<RecognizeResult> = recognizeOnce,
): Recorder {
  let current: AbortController | null = null;
  return {
    async record() {
      current?.abort();
      const controller = new AbortController();
      current = controller;
      const result = await recognize(controller.signal);
      if (controller.signal.aborted) return null;
      if (current === controller) current = null;
      return result;
    },
    cancel() {
      current?.abort();
      current = null;
    },
  };
}
