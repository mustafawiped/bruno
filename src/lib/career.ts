/** Career levels instead of numbered levels (spec §10). */
export const CAREER_LEVELS = [
  { id: 'intern', titleTr: 'Stajyer', minXp: 0 },
  { id: 'junior', titleTr: 'Junior', minXp: 300 },
  { id: 'mid', titleTr: 'Mid', minXp: 1000 },
  { id: 'senior', titleTr: 'Senior', minXp: 3000 },
  { id: 'lead', titleTr: 'Lead', minXp: 7000 },
  { id: 'expert', titleTr: 'Uzman', minXp: 15000 },
] as const;

export interface CareerLevel {
  index: number;
  titleTr: string;
  minXp: number;
  nextMinXp: number | null;
  /** 0–1 progress toward the next level; 1 at the top level. */
  progress: number;
}

export function careerLevel(xp: number): CareerLevel {
  let index = 0;
  CAREER_LEVELS.forEach((level, i) => {
    if (xp >= level.minXp) index = i;
  });
  const level = CAREER_LEVELS[index];
  const next = CAREER_LEVELS[index + 1];
  const progress = next ? (xp - level.minXp) / (next.minXp - level.minXp) : 1;
  return {
    index,
    titleTr: level.titleTr,
    minXp: level.minXp,
    nextMinXp: next ? next.minXp : null,
    progress: Math.min(1, Math.max(0, progress)),
  };
}

/** "Junior Yazılımcı" */
export function careerTitle(xp: number, professionNameTr: string): string {
  return `${careerLevel(xp).titleTr} ${professionNameTr}`;
}
