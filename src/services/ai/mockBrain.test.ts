import { describe, expect, it } from 'vitest';
import type { ChatIntent, ErrorRule, Scenario } from '../../content/types';
import { createMockBrain, CHAT_SUGGESTIONS } from './mockBrain';
import type { ChatMessage, LearnerContext, StreamEvent } from './types';

const ctx: LearnerContext = { professionId: 'doctor', level: 'B1', goals: ['clients'], name: 'Ayşe' };

const rules: ErrorRule[] = [
  {
    id: 'agree',
    pattern: "\\b(?:I'm|I am) agree\\b",
    replacement: 'I agree',
    reasonTr: '"Agree" zaten fiil.',
    example: { wrong: "I'm agree.", right: 'I agree.' },
  },
  {
    id: 'informations',
    pattern: '\\binformations\\b',
    replacement: 'information',
    reasonTr: '"Information" sayılamaz.',
    example: { wrong: 'informations', right: 'information' },
  },
];

const intents: ChatIntent[] = [
  { id: 'greet', patterns: ['\\b(merhaba|selam|hello|hi)\\b'], answerTr: 'Selam! Bugün hangi iş durumunu çalışalım?' },
];

const scenario: Scenario = {
  id: 'doctor-anamnesis',
  professionId: 'doctor',
  titleTr: 'Anamnez',
  descTr: 'Baş ağrısı',
  roleTr: 'Bruno, hastan Mr. Smith rolünde',
  outfit: 'none',
  opening: { en: "Doctor, I've had a headache.", tr: 'Doktor, başım ağrıyor.' },
  goals: [
    { id: 'duration', labelTr: 'Süreyi sor', patterns: ['how long', 'since when'], reply: { en: 'Three days.', tr: 'Üç gün.' }, hint: 'How long have you had it?' },
    { id: 'severity', labelTr: 'Şiddeti sor', patterns: ['scale', 'how bad'], reply: { en: 'About a seven.', tr: 'Yedi gibi.' }, hint: 'On a scale of one to ten, how bad is it?' },
    { id: 'meds', labelTr: 'İlaçları sor', patterns: ['medication', 'allerg'], reply: { en: 'Just ibuprofen.', tr: 'Sadece ibuprofen.' }, hint: 'Are you taking any medication?' },
    { id: 'other', labelTr: 'Diğer belirtiler', patterns: ['nausea', 'dizz', 'other symptoms'], reply: { en: 'A little dizzy.', tr: 'Biraz baş dönmesi.' }, hint: 'Any other symptoms?' },
  ],
  closing: { en: 'Thank you, doctor.', tr: 'Teşekkürler doktor.' },
  fallbacks: [
    { en: 'Sorry, could you say that again?', tr: 'Pardon, tekrar eder misiniz?' },
    { en: "I'm not sure I understand.", tr: 'Anladığımdan emin değilim.' },
    { en: 'What do you mean, doctor?', tr: 'Ne demek istiyorsunuz doktor?' },
  ],
  disclaimer: true,
};

const brain = createMockBrain({
  rules,
  intents,
  getScenario: (id) => (id === scenario.id ? scenario : null),
  emailSamples: [],
  timing: { think: 0, token: 0 },
});

async function collect(stream: AsyncIterable<StreamEvent>): Promise<StreamEvent[]> {
  const out: StreamEvent[] = [];
  for await (const e of stream) out.push(e);
  return out;
}

const user = (text: string, id = text): ChatMessage => ({ id, role: 'user', text });

describe('MockBrain.reviewEmail', () => {
  it('fixes known Turkish-speaker errors and reacts with oops', async () => {
    const r = await brain.reviewEmail("I'm agree with your informations.", ctx);
    expect(r.correctedText).toBe('I agree with your information.');
    expect(r.changes.map((c) => c.to)).toEqual(['I agree', 'information']);
    expect(r.mood).toBe('oops');
  });

  it('is happy with a clean email', async () => {
    const r = await brain.reviewEmail('Thank you for your patience. Could you confirm the date?', ctx);
    expect(r.changes).toEqual([]);
    expect(r.mood).toBe('happy');
  });
});

describe('MockBrain.evaluate', () => {
  const groups = [
    ['how long', 'since when'],
    ['headache', 'pain'],
  ];

  it('accepts an answer that covers every keyword group', async () => {
    const r = await brain.evaluate({ exerciseId: 'x', userAnswer: 'How long have you had this headache?', keywordGroups: groups, sampleAnswers: ['How long have you had this pain?'], context: ctx });
    expect(r.verdict).toBe('correct');
    expect(r.mood).toBe('happy');
    expect(r.betterVersions).toEqual(['How long have you had this pain?']);
  });

  it('rejects an answer that covers only some keyword groups', async () => {
    const r = await brain.evaluate({ exerciseId: 'x', userAnswer: 'How long have you been here?', keywordGroups: groups, context: ctx });
    expect(r.verdict).toBe('incorrect');
    expect(r.score).toBe(50);
    expect(r.feedbackTr).toMatch(/eksik/);
  });

  it('rejects an answer that covers no group', async () => {
    const r = await brain.evaluate({ exerciseId: 'x', userAnswer: 'Good morning.', keywordGroups: groups, context: ctx });
    expect(r.verdict).toBe('incorrect');
    expect(r.mood).toBe('oops');
  });

  it('downgrades a correct answer that contains a known error to almost', async () => {
    const r = await brain.evaluate({ exerciseId: 'x', userAnswer: "I'm agree, how long is the pain?", keywordGroups: groups, context: ctx });
    expect(r.verdict).toBe('almost');
    expect(r.corrections[0].to).toBe('I agree');
  });
});

describe('MockBrain.roleplayTurn', () => {
  it('marks the matched goal done and ends with a done event', async () => {
    const events = await collect(brain.roleplayTurn(scenario.id, [], 'How long have you had this headache?', ctx));
    expect(events).toContainEqual({ type: 'goal', goalId: 'duration', done: true });
    const last = events.at(-1);
    expect(last?.type).toBe('done');
    if (last?.type === 'done') expect(last.message.text).toBe('Three days.');
  });

  it('answers with a fallback when no goal matches', async () => {
    const events = await collect(brain.roleplayTurn(scenario.id, [], 'Nice weather.', ctx));
    expect(events.some((e) => e.type === 'goal')).toBe(false);
    const last = events.at(-1);
    if (last?.type === 'done') expect(scenario.fallbacks.map((f) => f.en)).toContain(last.message.text);
  });

  it('finishes when the last goal is met', async () => {
    const history = [user('How long?'), user('On a scale, how bad?'), user('Any medication?')];
    const events = await collect(brain.roleplayTurn(scenario.id, history, 'Any nausea?', ctx));
    const last = events.at(-1);
    expect(last?.type === 'done' && last.finished).toBe(true);
  });

  it('stops streaming when aborted', async () => {
    const controller = new AbortController();
    const events: StreamEvent[] = [];
    for await (const e of brain.roleplayTurn(scenario.id, [], 'How long have you had it?', ctx, controller.signal)) {
      events.push(e);
      if (e.type === 'token') controller.abort();
    }
    expect(events.filter((e) => e.type === 'token')).toHaveLength(1);
    expect(events.some((e) => e.type === 'done')).toBe(false);
  });
});

describe('MockBrain.chat', () => {
  it('answers a matching intent in Turkish', async () => {
    const events = await collect(brain.chat([], 'hello', ctx));
    const last = events.at(-1);
    expect(last?.type === 'done' && last.message.text).toBe('Selam! Bugün hangi iş durumunu çalışalım?');
  });

  it('gives an honest fallback with suggestions for unknown questions', async () => {
    const events = await collect(brain.chat([], 'qwerty asdf', ctx));
    const last = events.at(-1);
    expect(last?.type).toBe('done');
    if (last?.type === 'done') {
      expect(last.message.text).toMatch(/yanıtlayamıyorum/);
      expect(last.suggestions).toEqual(CHAT_SUGGESTIONS.slice(0, 3));
    }
  });
});

describe('MockBrain.hint and debrief', () => {
  it('hints the first goal not yet met', async () => {
    expect(await brain.hint(scenario.id, [user('How long?')], ctx)).toBe('On a scale of one to ten, how bad is it?');
  });

  it('scores the share of goals met and lists corrections', async () => {
    const history = [user('How long?'), user("I'm agree. On a scale, how bad?")];
    const r = await brain.debrief(scenario.id, history, ctx, 0);
    expect(r.goals.filter((g) => g.done).map((g) => g.id)).toEqual(['duration', 'severity']);
    expect(r.score).toBe(3);
    expect(r.corrections.map((c) => c.to)).toEqual(['I agree']);
    expect(r.xp).toBe(36);
  });
});
