import { describe, expect, it } from 'vitest';
import { checkAnswer, editDistance, matchKeywordGroups, normalizeAnswer } from './answerCheck';

describe('normalizeAnswer', () => {
  it('lowercases, unifies curly apostrophes, strips punctuation and collapses spaces', () => {
    expect(normalizeAnswer('  I’m   blocked today. ')).toBe('i am blocked today');
  });

  it('expands common contractions', () => {
    expect(normalizeAnswer("It's on track, don't worry!")).toBe('it is on track do not worry');
  });

  it('treats hyphens as spaces', () => {
    expect(normalizeAnswer('a follow-up call')).toBe('a follow up call');
  });
});

describe('editDistance', () => {
  it('counts a swapped pair of letters as one edit', () => {
    expect(editDistance('the', 'teh')).toBe(1);
  });

  it('counts insertions and deletions', () => {
    expect(editDistance('blocker', 'blockr')).toBe(1);
    expect(editDistance('abc', 'abcde')).toBe(2);
  });
});

describe('checkAnswer', () => {
  const accepted = ['I have a blocker today.'];

  it('accepts case, punctuation and spacing variants', () => {
    expect(checkAnswer('i have a blocker today!!', accepted).verdict).toBe('correct');
    expect(checkAnswer('I  have a blocker today', accepted).verdict).toBe('correct');
  });

  it('accepts a contraction for the long form', () => {
    expect(checkAnswer('I’m blocked  today', ['I am blocked today.']).verdict).toBe('correct');
  });

  it('marks a one-letter typo as almost', () => {
    expect(checkAnswer('I have a blockr today', accepted).verdict).toBe('almost');
  });

  it('rejects wrong word order', () => {
    expect(checkAnswer('Today a blocker I have', accepted).verdict).toBe('incorrect');
  });

  it('rejects empty input', () => {
    expect(checkAnswer('   ', accepted).verdict).toBe('incorrect');
  });

  it('does not call a one-letter change in a very short answer almost', () => {
    expect(checkAnswer('yet', ['Yes.']).verdict).toBe('incorrect');
  });

  it('returns the closest accepted answer', () => {
    const result = checkAnswer('Today I have a blockr', ['I have a blocker today.', 'Today I have a blocker.']);
    expect(result.verdict).toBe('almost');
    expect(result.closest).toBe('Today I have a blocker.');
  });

  it('rejects a one-letter difference when typos are impossible (word chips)', () => {
    const answers = ['Your room is on the third floor.'];
    expect(checkAnswer('Your room is in the third floor', answers, { allowTypos: false }).verdict).toBe('incorrect');
    expect(checkAnswer('your room is on the third floor', answers, { allowTypos: false }).verdict).toBe('correct');
  });
});

describe('matchKeywordGroups', () => {
  const groups = [
    ['how long', 'since when'],
    ['headache', 'pain'],
  ];

  it('is ok when every group has a match', () => {
    expect(matchKeywordGroups('How long have you had this headache?', groups)).toEqual({ ok: true, missing: [] });
  });

  it('lists the groups without a match', () => {
    expect(matchKeywordGroups('Do you have a headache?', groups)).toEqual({ ok: false, missing: [0] });
  });

  it('ignores curly apostrophes and case', () => {
    expect(matchKeywordGroups('SINCE WHEN does the pain…', groups).ok).toBe(true);
  });

  it('does not match a keyword inside another word', () => {
    expect(matchKeywordGroups('Could you review my project?', [['pr']]).ok).toBe(false);
    expect(matchKeywordGroups('Could you please check it?', [['lease']]).ok).toBe(false);
  });

  it('matches short and numeric keywords only as whole words', () => {
    expect(matchKeywordGroups('Could you review my PR?', [['pr']]).ok).toBe(true);
    expect(matchKeywordGroups('Breakfast is served until 17.', [['7']]).ok).toBe(false);
    expect(matchKeywordGroups('Breakfast is from 7 to 10.', [['7']]).ok).toBe(true);
  });

  it('lets longer keywords match as word stems', () => {
    expect(matchKeywordGroups('Thanks for your time.', [['thank']]).ok).toBe(true);
    expect(matchKeywordGroups('What happened after the update?', [['what happen']]).ok).toBe(true);
  });
});
