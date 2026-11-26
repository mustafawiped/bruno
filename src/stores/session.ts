import { create } from 'zustand';
import type { ProfessionId } from '../content/types';
import { setSfxEnabled } from '../design/sfx';
import { clearAll } from '../services/storage';
import {
  profileService,
  DEFAULT_SETTINGS,
  type NewProfile,
  type Profile,
  type Settings,
} from '../services/profile/profileService';
import {
  progressService,
  type LessonSubmission,
  type ProgressSnapshot,
  type RewardResult,
  type ScenarioSubmission,
} from '../services/progress/progressService';

interface SessionState {
  status: 'idle' | 'loading' | 'ready';
  profile: Profile | null;
  settings: Settings;
  snapshot: ProgressSnapshot | null;
  init(): Promise<void>;
  refresh(): Promise<void>;
  completeOnboarding(p: NewProfile): Promise<Profile>;
  updateProfile(patch: Partial<NewProfile>): Promise<void>;
  switchProfession(id: ProfessionId): Promise<void>;
  submitLesson(sub: LessonSubmission): Promise<RewardResult>;
  submitScenario(sub: ScenarioSubmission): Promise<RewardResult>;
  loseHeart(): Promise<void>;
  refillHearts(): Promise<boolean>;
  buyFreeze(): Promise<boolean>;
  setSettings(patch: Partial<Settings>): Promise<void>;
  resetAll(): Promise<void>;
}

export const useSession = create<SessionState>((set, get) => ({
  status: 'idle',
  profile: null,
  settings: { ...DEFAULT_SETTINGS },
  snapshot: null,

  async init() {
    if (get().status !== 'idle') return;
    set({ status: 'loading' });
    const [profile, settings, snapshot] = await Promise.all([
      profileService.getProfile(),
      profileService.getSettings(),
      progressService.getSnapshot(),
    ]);
    setSfxEnabled(settings.sound);
    set({ profile, settings, snapshot, status: 'ready' });
  },

  async refresh() {
    set({ snapshot: await progressService.getSnapshot() });
  },

  async completeOnboarding(p) {
    const profile = await profileService.saveProfile(p);
    set({ profile });
    return profile;
  },

  async updateProfile(patch) {
    const current = get().profile;
    if (!current) return;
    set({ profile: await profileService.saveProfile({ ...current, ...patch }) });
  },

  async switchProfession(id) {
    await get().updateProfile({ professionId: id });
  },

  async submitLesson(sub) {
    const result = await progressService.submitLesson(sub);
    set({ snapshot: result.snapshot });
    return result;
  },

  async submitScenario(sub) {
    const result = await progressService.submitScenario(sub);
    set({ snapshot: result.snapshot });
    return result;
  },

  async loseHeart() {
    set({ snapshot: await progressService.loseHeart() });
  },

  async refillHearts() {
    const r = await progressService.refillHearts();
    if (r.ok) set({ snapshot: r.snapshot });
    return r.ok;
  },

  async buyFreeze() {
    const r = await progressService.buyFreeze();
    if (r.ok) set({ snapshot: r.snapshot });
    return r.ok;
  },

  async setSettings(patch) {
    const settings = await profileService.saveSettings({ ...get().settings, ...patch });
    setSfxEnabled(settings.sound);
    set({ settings });
  },

  async resetAll() {
    clearAll();
    await profileService.clear();
    const snapshot = await progressService.reset();
    set({ profile: null, settings: { ...DEFAULT_SETTINGS }, snapshot });
  },
}));
