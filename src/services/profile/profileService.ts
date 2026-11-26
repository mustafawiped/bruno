import type { Cefr, GoalId, ProfessionId } from '../../content/types';
import { isProfessionId } from '../../content/professions';
import { isNum, isRecord, isStr, isStrArray, readJSON, writeJSON } from '../storage';

export type DailyGoalXp = 10 | 20 | 30 | 50;
export const DAILY_GOALS: DailyGoalXp[] = [10, 20, 30, 50];
export const CEFR_LEVELS: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const GOAL_IDS: GoalId[] = ['interview', 'daily', 'abroad', 'promotion', 'presentation', 'clients'];

export interface Profile {
  name: string;
  professionId: ProfessionId;
  level: Cefr;
  goals: GoalId[];
  dailyGoalXp: DailyGoalXp;
  createdAt: string;
  /** Six digits shown on the ID badge. */
  brunoId: string;
}

export type NewProfile = Omit<Profile, 'createdAt' | 'brunoId'>;

export type MicConsent = 'unknown' | 'granted' | 'denied';

export interface Settings {
  sound: boolean;
  micConsent: MicConsent;
}

export const DEFAULT_SETTINGS: Settings = { sound: true, micConsent: 'unknown' };

function isProfile(v: unknown): v is Profile {
  return (
    isRecord(v) &&
    isStr(v.name) &&
    v.name.trim().length > 0 &&
    isProfessionId(v.professionId) &&
    CEFR_LEVELS.includes(v.level as Cefr) &&
    isStrArray(v.goals) &&
    v.goals.every((g) => GOAL_IDS.includes(g as GoalId)) &&
    isNum(v.dailyGoalXp) &&
    DAILY_GOALS.includes(v.dailyGoalXp as DailyGoalXp) &&
    isStr(v.createdAt) &&
    isStr(v.brunoId)
  );
}

function sanitizeSettings(v: unknown): Settings {
  if (!isRecord(v)) return { ...DEFAULT_SETTINGS };
  return {
    sound: typeof v.sound === 'boolean' ? v.sound : DEFAULT_SETTINGS.sound,
    micConsent: v.micConsent === 'granted' || v.micConsent === 'denied' ? v.micConsent : 'unknown',
  };
}

const newBrunoId = () => String(Math.floor(100000 + Math.random() * 900000));

export function createProfileService() {
  let profile: Profile | null | undefined;
  let settings: Settings | undefined;

  return {
    async getProfile(): Promise<Profile | null> {
      if (profile === undefined) {
        const raw = readJSON<unknown>('profile', null);
        profile = isProfile(raw) ? raw : null;
      }
      return profile ? { ...profile } : null;
    },

    async saveProfile(p: NewProfile | Profile): Promise<Profile> {
      const full: Profile = {
        ...p,
        name: p.name.trim(),
        createdAt: 'createdAt' in p ? p.createdAt : new Date().toISOString(),
        brunoId: 'brunoId' in p ? p.brunoId : newBrunoId(),
      };
      profile = full;
      writeJSON('profile', full);
      return { ...full };
    },

    async getSettings(): Promise<Settings> {
      if (!settings) settings = sanitizeSettings(readJSON<unknown>('settings', null));
      return { ...settings };
    },

    async saveSettings(next: Settings): Promise<Settings> {
      settings = { ...next };
      writeJSON('settings', settings);
      return { ...settings };
    },

    async clear(): Promise<void> {
      profile = null;
      settings = { ...DEFAULT_SETTINGS };
    },
  };
}

export type ProfileService = ReturnType<typeof createProfileService>;
export const profileService = createProfileService();
