"use client";

import { motion } from "framer-motion";
import { LevelBadge } from "./LevelBadge";
import { XPBar } from "./XPBar";
import { getRankTitle } from "@/lib/game-engine/rank-titles";
import { getLevelFromTotalXP } from "@/lib/game-engine/level-system";
import type { User } from "@/types";

interface PlayerCardProps {
  user: Pick<User, "id" | "username" | "displayName" | "avatarUrl" | "totalXP" | "level" | "currentStreak">;
  rank?: number;
  showXP?: boolean;
}

export function PlayerCard({ user, rank, showXP = false }: PlayerCardProps) {
  const levelInfo = getLevelFromTotalXP(user.totalXP);
  const rankInfo  = getRankTitle(user.level);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-gaming-card border border-gaming-border rounded-xl p-4 flex items-center gap-3"
      style={{ boxShadow: "0 0 0 1px rgba(0,240,255,0.05)" }}
    >
      {rank && (
        <span className="text-lg font-gaming font-black text-gaming-muted w-8 text-center flex-shrink-0">
          #{rank}
        </span>
      )}

      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div className="w-12 h-12 rounded-full bg-gaming-surface border-2 border-gaming-border flex items-center justify-center overflow-hidden">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.displayName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xl">
              {user.displayName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-body font-bold text-gaming-text truncate">{user.displayName}</span>
          <span className="text-xs font-gaming" style={{ color: rankInfo.color }}>Lv.{user.level}</span>
        </div>
        <p className="text-xs font-gaming" style={{ color: rankInfo.color }}>{rankInfo.title}</p>
        {showXP && (
          <div className="mt-1.5">
            <XPBar levelInfo={levelInfo} compact />
          </div>
        )}
      </div>

      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className="text-sm font-gaming font-bold text-gaming-primary">
          {user.totalXP.toLocaleString()} XP
        </span>
        {user.currentStreak > 0 && (
          <span className="text-xs text-gaming-muted">🔥 {user.currentStreak}</span>
        )}
      </div>
    </motion.div>
  );
}
