"use client";

import { motion } from "framer-motion";
import { formatNumber } from "@/lib/utils";
import type { LevelInfo } from "@/types";

interface XPBarProps {
  levelInfo: LevelInfo;
  compact?: boolean;
}

export function XPBar({ levelInfo, compact = false }: XPBarProps) {
  const { currentXP, requiredXP, progress } = levelInfo;
  const pct = Math.min(progress * 100, 100);

  if (compact) {
    return (
      <div className="w-full">
        <div className="relative h-2 bg-gaming-border rounded-full overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 bg-xp-gradient rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"
            style={{ backgroundSize: "200% 100%" }}
          />
        </div>
        <p className="text-[10px] text-gaming-muted mt-0.5 text-right">
          {formatNumber(currentXP)}/{formatNumber(requiredXP)} XP
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs font-body text-gaming-muted">Experiencia</span>
        <span className="text-xs font-body text-gaming-primary font-semibold">
          {formatNumber(currentXP)} / {formatNumber(requiredXP)} XP
        </span>
      </div>

      <div className="relative h-5 bg-gaming-border rounded-full overflow-hidden border border-gaming-border shadow-inner">
        <motion.div
          className="absolute inset-y-0 left-0 bg-xp-gradient rounded-full flex items-center justify-end pr-2"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          {pct > 15 && (
            <span className="text-[10px] font-gaming font-bold text-white drop-shadow">
              {Math.floor(pct)}%
            </span>
          )}
        </motion.div>

        {/* Shimmer effect */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none animate-shimmer"
          style={{ backgroundSize: "200% 100%" }}
        />
      </div>
    </div>
  );
}
