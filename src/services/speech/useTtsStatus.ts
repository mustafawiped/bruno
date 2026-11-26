import { useSyncExternalStore } from 'react';
import { voiceWatch, type TtsStatus } from './tts';

/** Live English-voice status; re-renders when the browser's voice list loads or changes. */
export function useTtsStatus(): TtsStatus {
  return useSyncExternalStore(voiceWatch.subscribe, voiceWatch.status, () => 'pending');
}
