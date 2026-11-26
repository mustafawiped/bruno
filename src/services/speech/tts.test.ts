import { describe, expect, it } from 'vitest';
import { createVoiceWatch, pickEnglishVoice, ttsStatus, type SynthLike, type VoiceLike } from './tts';

const voice = (lang: string, name = lang): VoiceLike => ({ lang, name });

describe('pickEnglishVoice', () => {
  it('prefers a natural-sounding US English voice', () => {
    expect(pickEnglishVoice([voice('en-GB', 'Daniel'), voice('en-US', 'Google US English')])?.name).toBe('Google US English');
  });

  it('accepts Android-style language tags', () => {
    expect(pickEnglishVoice([voice('tr_TR'), voice('en_US', 'English')])?.name).toBe('English');
  });

  it('finds nothing in a Turkish-only voice list', () => {
    expect(pickEnglishVoice([voice('tr-TR', 'Yelda')])).toBeUndefined();
  });
});

describe('ttsStatus', () => {
  it('is unavailable without speech synthesis', () => {
    expect(ttsStatus({ synth: false, voices: [], settled: true })).toBe('unavailable');
  });

  it('is ready with an English voice', () => {
    expect(ttsStatus({ synth: true, voices: [voice('en-US')], settled: false })).toBe('ready');
  });

  it('is unavailable once the voices have loaded and none is English', () => {
    expect(ttsStatus({ synth: true, voices: [voice('tr-TR')], settled: false })).toBe('unavailable');
  });

  it('waits while the voice list is still loading', () => {
    expect(ttsStatus({ synth: true, voices: [], settled: false })).toBe('pending');
  });

  it('gives up on an empty voice list once loading has settled', () => {
    expect(ttsStatus({ synth: true, voices: [], settled: true })).toBe('unavailable');
  });
});

/** A speechSynthesis stand-in whose voices arrive later, like Chrome's. */
function fakeSynth(): SynthLike & { load: (v: VoiceLike[]) => void } {
  let voices: VoiceLike[] = [];
  const handlers: (() => void)[] = [];
  return {
    getVoices: () => voices,
    addEventListener: (_type: 'voiceschanged', h: () => void) => void handlers.push(h),
    load(v) {
      voices = v;
      handlers.forEach((h) => h());
    },
  };
}

describe('createVoiceWatch', () => {
  it('re-checks the voices when the browser reports that they changed', () => {
    const synth = fakeSynth();
    const watch = createVoiceWatch(synth, 1500, () => 0);
    let calls = 0;
    watch.subscribe(() => (calls += 1));
    expect(watch.status()).toBe('pending');
    synth.load([voice('tr-TR'), voice('en-GB', 'Daniel')]);
    expect(watch.status()).toBe('ready');
    expect(calls).toBe(1);
  });

  it('reports a device without English voices as unavailable', () => {
    const synth = fakeSynth();
    const watch = createVoiceWatch(synth, 1500, () => 0);
    watch.subscribe(() => {});
    synth.load([voice('tr-TR', 'Yelda')]);
    expect(watch.status()).toBe('unavailable');
  });

  it('stops waiting when no voices arrive within the grace period', () => {
    const synth = fakeSynth();
    let fire = () => {};
    const watch = createVoiceWatch(synth, 1500, (cb) => {
      fire = cb;
      return 0;
    });
    watch.subscribe(() => {});
    expect(watch.status()).toBe('pending');
    fire();
    expect(watch.status()).toBe('unavailable');
  });
});
