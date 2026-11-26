export type BadgeId =
  | 'first-lesson'
  | 'perfect-lesson'
  | 'streak-3'
  | 'streak-7'
  | 'first-scenario'
  | 'lessons-10'
  | 'xp-500';

export interface Badge {
  id: BadgeId;
  nameTr: string;
  descTr: string;
}

export const BADGES: Badge[] = [
  { id: 'first-lesson', nameTr: 'İlk ders', descTr: 'İlk dersini bitirdin.' },
  { id: 'perfect-lesson', nameTr: 'Hatasız', descTr: 'Bir dersi hiç hata yapmadan bitirdin.' },
  { id: 'streak-3', nameTr: 'Üç bardak çay', descTr: '3 günlük seri yaptın.' },
  { id: 'streak-7', nameTr: 'Bir demlik', descTr: '7 günlük seri yaptın.' },
  { id: 'first-scenario', nameTr: 'İlk senaryo', descTr: 'Bruno ile ilk iş senaryonu tamamladın.' },
  { id: 'lessons-10', nameTr: 'On ders', descTr: '10 ders bitirdin.' },
  { id: 'xp-500', nameTr: '500 XP', descTr: 'Toplam 500 XP topladın.' },
];

export interface BadgeInput {
  lessonsDone: number;
  perfectLessons: number;
  streakCount: number;
  scenariosDone: number;
  totalXp: number;
}

export function earnedBadges(s: BadgeInput): BadgeId[] {
  const out: BadgeId[] = [];
  if (s.lessonsDone >= 1) out.push('first-lesson');
  if (s.perfectLessons >= 1) out.push('perfect-lesson');
  if (s.streakCount >= 3) out.push('streak-3');
  if (s.streakCount >= 7) out.push('streak-7');
  if (s.scenariosDone >= 1) out.push('first-scenario');
  if (s.lessonsDone >= 10) out.push('lessons-10');
  if (s.totalXp >= 500) out.push('xp-500');
  return out;
}

export function badgeById(id: BadgeId): Badge {
  return BADGES.find((b) => b.id === id) ?? BADGES[0];
}
