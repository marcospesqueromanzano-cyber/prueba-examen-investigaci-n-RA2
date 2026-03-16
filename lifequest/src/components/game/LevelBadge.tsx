"use client";

import { motion } from "framer-motion";
import type { RankInfo } from "@/types";

interface LevelBadgeProps {
  level: number;
  rankInfo: RankInfo;
  size?: "sm" | "md" | "lg";
  showTitle?: boolean;
}

export function LevelBadge({ level, rankInfo, size = "md", showTitle = false }: LevelBadgeProps) {
  const sizes = {
    sm: { outer: "w-8 h-8",  text: "text-xs",  border: "border" },
    md: { outer: "w-12 h-12", text: "text-sm",  border: "border-2" },
    lg: { outer: "w-20 h-20", text: "text-2xl", border: "border-2" },
  };

  const s = sizes[size];

  return (
    <div className="flex flex-col items-center gap-1">
      <motion.div
        className={`${s.outer} rounded-full ${s.border} flex items-center justify-center relative`}
        style={{ borderColor: rankInfo.color, boxShadow: `0 0 12px ${rankInfo.color}40` }}
        whileHover={{ scale: 1.05 }}
      >
        <span
          className={`${s.text} font-gaming font-bold`}
          style={{ color: rankInfo.color }}
        >
          {level}
        </span>
        {/* Glow ring */}
        <div
          className="absolute inset-0 rounded-full animate-glow-pulse opacity-30"
          style={{ backgroundColor: rankInfo.color }}
        />
      </motion.div>
      {showTitle && (
        <span
          className="text-xs font-gaming font-bold tracking-wide"
          style={{ color: rankInfo.color }}
        >
          {rankInfo.title}
        </span>
      )}
    </div>
  );
}
