import { useEffect, useState } from 'react';
import { createRecorder, type Recorder } from './recorder';

/** A recorder owned by one component: unmounting stops any recording still running. */
export function useRecorder(): Recorder {
  const [recorder] = useState(() => createRecorder());
  useEffect(() => () => recorder.cancel(), [recorder]);
  return recorder;
}
