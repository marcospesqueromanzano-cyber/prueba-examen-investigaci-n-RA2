export function getStreakMultiplier(streak: number): number {
  if (streak >= 30) return 2.0;
  if (streak >= 14) return 1.5;
  if (streak >= 7)  return 1.25;
  if (streak >= 3)  return 1.1;
  return 1.0;
}

export function getStreakBonusLabel(streak: number): string {
  const mult = getStreakMultiplier(streak);
  if (mult === 1.0) return "";
  return `x${mult} Bonus`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isYesterday(date: Date, reference: Date = new Date()): boolean {
  const yesterday = new Date(reference);
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(date, yesterday);
}

export function calculateNewStreak(
  lastActiveDate: Date | null,
  currentStreak: number
): { newStreak: number; streakBroken: boolean } {
  if (!lastActiveDate) {
    return { newStreak: 1, streakBroken: false };
  }

  const now = new Date();

  if (isSameDay(lastActiveDate, now)) {
    return { newStreak: currentStreak, streakBroken: false };
  }

  if (isYesterday(lastActiveDate, now)) {
    return { newStreak: currentStreak + 1, streakBroken: false };
  }

  return { newStreak: 1, streakBroken: true };
}
