"use client";

import { motion } from "framer-motion";
import { getStreakMultiplier, getStreakBonusLabel } from "@/lib/game-engine/streak-tracker";

interface DailyStreakCounterProps {
  streak: number;
  compact?: boolean;
}

export function DailyStreakCounter({ streak, compact = false }: DailyStreakCounterProps) {
  const multiplier   = getStreakMultiplier(streak);
  const hasBonus     = multiplier > 1;
  const bonusLabel   = getStreakBonusLabel(streak);

  const streakColor =
    streak >= 30 ? "#FFD700" :
    streak >= 14 ? "#A855F7" :
    streak >= 7  ? "#F97316" :
    streak >= 3  ? "#EF4444" :
                   "#64748B";

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        <motion.span
          className="text-base"
          animate={streak > 0 ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
        >
          🔥
        </motion.span>
        <span className="text-sm font-gaming font-bold" style={{ color: streakColor }}>
          {streak}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <motion.div
        className="flex items-center gap-1.5"
        animate={streak > 0 ? { scale: [1, 1.05, 1] } : {}}
        transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
      >
        <span className="text-xl animate-streak-fire">🔥</span>
        <span
          className="text-2xl font-gaming font-black"
          style={{ color: streakColor, textShadow: `0 0 10px ${streakColor}` }}
        >
          {streak}
        </span>
      </motion.div>
      <p className="text-xs text-gaming-muted font-body">días de racha</p>
      {hasBonus && (
        <span
          className="text-xs font-gaming font-bold mt-1 px-2 py-0.5 rounded-full"
          style={{ color: streakColor, backgroundColor: `${streakColor}20` }}
        >
          {bonusLabel}
        </span>
      )}
    </div>
  );
}
