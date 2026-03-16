import { getStreakMultiplier } from "./streak-tracker";

export const BASE_XP: Record<string, number> = {
  TRIVIAL:   10,
  EASY:      25,
  MEDIUM:    50,
  HARD:      100,
  EPIC:      250,
  LEGENDARY: 500,
};

export function calculateXPReward(
  baseXP: number,
  streak: number
): { xp: number; streakBonus: boolean; multiplier: number } {
  const multiplier = getStreakMultiplier(streak);
  const xp = Math.floor(baseXP * multiplier);
  return { xp, streakBonus: multiplier > 1, multiplier };
}

export function clampXP(xp: number, difficulty: string): number {
  const base = BASE_XP[difficulty] ?? 50;
  const min = Math.floor(base * 0.5);
  const max = Math.floor(base * 1.5);
  return Math.max(min, Math.min(max, xp));
}
