import { describe, expect, it } from 'vitest';
import { GROUP_SIZE, mockRivals, rankBoard } from './league';
import { hashString, mulberry32, shuffle } from './random';

describe('random helpers', () => {
  it('hashes strings deterministically', () => {
    expect(hashString('bruno')).toBe(hashString('bruno'));
    expect(hashString('bruno')).not.toBe(hashString('brunO'));
  });

  it('shuffles into a permutation, reproducibly for the same seed', () => {
    const a = shuffle([1, 2, 3, 4, 5, 6], mulberry32(42));
    const b = shuffle([1, 2, 3, 4, 5, 6], mulberry32(42));
    expect(a).toEqual(b);
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('league', () => {
  const now = new Date(2026, 10, 26, 12, 0);

  it('creates the same rivals for the same seed and moment', () => {
    const a = mockRivals('developer:2026-W48', now);
    const b = mockRivals('developer:2026-W48', now);
    expect(a).toEqual(b);
    expect(a).toHaveLength(GROUP_SIZE - 1);
    expect(new Set(a.map((r) => r.name)).size).toBe(a.length);
    expect(a.every((r) => r.xp >= 0)).toBe(true);
  });

  it('ranks by XP with promotion and demotion zones', () => {
    const rivals = mockRivals('doctor:2026-W48', now);
    const top = Math.max(...rivals.map((r) => r.xp));
    const rows = rankBoard(rivals, { name: 'Ayşe', xp: top + 1 });
    expect(rows).toHaveLength(GROUP_SIZE);
    expect(rows[0]).toMatchObject({ isYou: true, rank: 1, zone: 'up' });
    expect(rows[6].zone).toBe('up');
    expect(rows[7].zone).toBe('stay');
    expect(rows[25].zone).toBe('down');
    expect(rows.map((r) => r.rank)).toEqual(Array.from({ length: GROUP_SIZE }, (_, i) => i + 1));
  });

  it('places you above rivals with the same XP', () => {
    const rows = rankBoard([{ id: 'r1', name: 'Deniz', initials: 'D', xp: 50 }], { name: 'Ayşe', xp: 50 });
    expect(rows[0].isYou).toBe(true);
  });
});
