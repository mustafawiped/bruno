import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRecorder } from './recorder';
import { recognizeOnce, type RecognizeResult } from './stt';

/** A recognizer that finishes only when the test says so, like a microphone waiting for silence. */
function slowRecognizer() {
  const calls: { signal: AbortSignal; finish: (r: RecognizeResult) => void }[] = [];
  const recognize = (signal: AbortSignal) =>
    new Promise<RecognizeResult>((finish) => {
      calls.push({ signal, finish });
    });
  return { recognize, calls };
}

afterEach(() => vi.unstubAllGlobals());

describe('createRecorder', () => {
  it('returns the transcript of a finished recording', async () => {
    const r = slowRecognizer();
    const rec = createRecorder(r.recognize);
    const pending = rec.record();
    r.calls[0].finish({ transcript: 'It is on track' });
    expect(await pending).toEqual({ transcript: 'It is on track' });
  });

  it('stops the microphone and drops a late transcript when cancelled', async () => {
    const r = slowRecognizer();
    const rec = createRecorder(r.recognize);
    const pending = rec.record();
    rec.cancel();
    expect(r.calls[0].signal.aborted).toBe(true);
    r.calls[0].finish({ transcript: 'late words' });
    expect(await pending).toBeNull();
  });

  it('stops the previous recording when a new one starts', async () => {
    const r = slowRecognizer();
    const rec = createRecorder(r.recognize);
    const first = rec.record();
    const second = rec.record();
    expect(r.calls[0].signal.aborted).toBe(true);
    r.calls[0].finish({ transcript: 'old' });
    r.calls[1].finish({ transcript: 'new' });
    expect(await first).toBeNull();
    expect(await second).toEqual({ transcript: 'new' });
  });
});

describe('recognizeOnce', () => {
  it('aborts the browser recognition when its signal aborts', async () => {
    const calls: string[] = [];
    class FakeRecognition {
      lang = '';
      interimResults = false;
      maxAlternatives = 1;
      onresult = null;
      onerror = null;
      onend = null;
      start() {
        calls.push('start');
      }
      abort() {
        calls.push('abort');
      }
    }
    vi.stubGlobal('window', { SpeechRecognition: FakeRecognition });
    const controller = new AbortController();
    const pending = recognizeOnce(controller.signal);
    controller.abort();
    expect(await pending).toEqual({ error: 'aborted' });
    expect(calls).toEqual(['start', 'abort']);
  });
});
