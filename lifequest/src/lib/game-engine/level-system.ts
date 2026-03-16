export function xpRequiredForLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.25));
}

export function getTotalXPForLevel(level: number): number {
  let total = 0;
  for (let i = 1; i < level; i++) {
    total += xpRequiredForLevel(i);
  }
  return total;
}

export function getLevelFromTotalXP(totalXP: number): {
  level: number;
  currentXP: number;
  requiredXP: number;
  progress: number;
} {
  let level = 1;
  let remaining = totalXP;

  while (remaining >= xpRequiredForLevel(level)) {
    remaining -= xpRequiredForLevel(level);
    level++;
  }

  const required = xpRequiredForLevel(level);
  return {
    level,
    currentXP: remaining,
    requiredXP: required,
    progress: required > 0 ? remaining / required : 0,
  };
}
