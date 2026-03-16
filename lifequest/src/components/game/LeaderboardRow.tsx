"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { getRankTitle } from "@/lib/game-engine/rank-titles";
import type { LeaderboardEntry } from "@/types";

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  isCurrentUser?: boolean;
  index: number;
}

export function LeaderboardRow({ entry, isCurrentUser = false, index }: LeaderboardRowProps) {
  const rankInfo = getRankTitle(entry.level);

  const rankEmoji =
    entry.rank === 1 ? "🥇" :
    entry.rank === 2 ? "🥈" :
    entry.rank === 3 ? "🥉" :
    null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
    >
      <Link href={`/game/profile/${entry.username}`}>
        <div
          className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:border-gaming-primary/40 hover:bg-gaming-surface ${
            isCurrentUser
              ? "border-gaming-primary/60 bg-gaming-primary/5"
              : "border-gaming-border bg-gaming-card"
          }`}
        >
          {/* Rank */}
          <div className="w-10 text-center flex-shrink-0">
            {rankEmoji ? (
              <span className="text-lg">{rankEmoji}</span>
            ) : (
              <span className="text-sm font-gaming text-gaming-muted">#{entry.rank}</span>
            )}
          </div>

          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-gaming-surface border border-gaming-border flex items-center justify-center flex-shrink-0 overflow-hidden">
            {entry.avatarUrl ? (
              <img src={entry.avatarUrl} alt={entry.displayName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg">{entry.displayName.charAt(0).toUpperCase()}</span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={`font-body font-semibold text-sm truncate ${isCurrentUser ? "text-gaming-primary" : "text-gaming-text"}`}>
                {entry.displayName}
              </span>
              {isCurrentUser && <span className="text-[10px] font-gaming text-gaming-primary">(tú)</span>}
            </div>
            <p className="text-xs font-gaming" style={{ color: rankInfo.color }}>
              Lv.{entry.level} · {rankInfo.title}
            </p>
          </div>

          {/* XP */}
          <div className="text-right flex-shrink-0">
            <p className="text-sm font-gaming font-bold text-gaming-primary">
              {entry.totalXP.toLocaleString()}
            </p>
            <p className="text-[10px] text-gaming-muted">XP</p>
          </div>

          {entry.currentStreak > 0 && (
            <div className="text-right flex-shrink-0 ml-1">
              <p className="text-xs font-gaming text-gaming-muted">🔥{entry.currentStreak}</p>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
