import { msUntilWeekEnd, weekKey } from '../../lib/dates';
import { LEAGUE_TIERS, mockRivals, rankBoard, type BoardRow, type LeagueTier } from '../../lib/league';
import type { Profile } from '../profile/profileService';
import type { ProgressSnapshot } from '../progress/progressService';

const TIER_FLOORS = [0, 200, 600, 1500, 4000];

/** Phase 1 mock: the tier follows lifetime XP. Phase 2: the server keeps weekly promotions. */
export function leagueTierFor(totalXp: number): LeagueTier {
  let tier = 0;
  TIER_FLOORS.forEach((floor, i) => {
    if (totalXp >= floor) tier = i;
  });
  return LEAGUE_TIERS[tier];
}

export interface LeagueBoard {
  tier: LeagueTier;
  tierIndex: number;
  rows: BoardRow[];
  msLeft: number;
  week: string;
}

export const leagueService = {
  async getBoard(profile: Profile, snapshot: ProgressSnapshot, now: Date = new Date()): Promise<LeagueBoard> {
    const tier = leagueTierFor(snapshot.stats.totalXp);
    const week = weekKey(now);
    const rivals = mockRivals(`${profile.professionId}:${week}:${tier}`, now);
    return {
      tier,
      tierIndex: LEAGUE_TIERS.indexOf(tier),
      rows: rankBoard(rivals, { name: profile.name, xp: snapshot.stats.weekly.xp }),
      msLeft: msUntilWeekEnd(now),
      week,
    };
  },
};
