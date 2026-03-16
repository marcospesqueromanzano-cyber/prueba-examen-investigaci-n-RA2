"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { usePlayer } from "@/hooks/usePlayer";
import { XPBar } from "@/components/game/XPBar";
import { LevelBadge } from "@/components/game/LevelBadge";
import { DailyStreakCounter } from "@/components/game/DailyStreakCounter";
import { StatsRadar } from "@/components/game/StatsRadar";
import { Card } from "@/components/ui/Card";
import { RARITY_COLORS } from "@/lib/game-engine/achievements";
import { RARITY_LABELS, DIFFICULTY_COLORS, CATEGORY_ICONS } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/utils";
import type { AchievementRarity } from "@/types";

export default function ProfilePage() {
  const { player, levelInfo, rankInfo, isLoading } = usePlayer();

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 bg-gaming-surface rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!player || !levelInfo || !rankInfo) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <Card glow="primary">
          <div className="flex items-start gap-5">
            {/* Avatar */}
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl bg-gaming-surface border-2 flex-shrink-0"
              style={{ borderColor: rankInfo.color, boxShadow: `0 0 20px ${rankInfo.color}30` }}
            >
              {player.avatarUrl ?? player.displayName.charAt(0)}
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-gaming font-black text-gaming-text">{player.displayName}</h1>
              <p className="text-sm text-gaming-muted font-body">@{player.username}</p>
              {player.bio && <p className="text-sm text-gaming-muted font-body mt-1">{player.bio}</p>}

              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="font-gaming font-bold text-sm" style={{ color: rankInfo.color }}>
                  {rankInfo.title}
                </span>
                <span className="text-xs text-gaming-muted font-gaming">
                  {player.totalXP.toLocaleString()} XP total
                </span>
                <span className="text-xs text-gaming-muted font-gaming">
                  Miembro desde {new Date(player.createdAt).toLocaleDateString("es-ES", { month: "long", year: "numeric" })}
                </span>
              </div>
            </div>

            <LevelBadge level={player.level} rankInfo={rankInfo} size="md" showTitle />
          </div>

          <div className="mt-4">
            <XPBar levelInfo={levelInfo} />
          </div>
        </Card>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center p-3">
          <p className="text-2xl font-gaming font-black text-gaming-primary">{player.level}</p>
          <p className="text-[10px] font-gaming text-gaming-muted uppercase">Nivel</p>
        </Card>
        <Card className="text-center p-3">
          <DailyStreakCounter streak={player.currentStreak} compact={false} />
        </Card>
        <Card className="text-center p-3">
          <p className="text-2xl font-gaming font-black text-gaming-secondary">{player.achievements.length}</p>
          <p className="text-[10px] font-gaming text-gaming-muted uppercase">Logros</p>
        </Card>
      </div>

      {/* Stats radar */}
      <Card>
        <h2 className="font-gaming font-bold text-gaming-text mb-2">📊 Estadísticas por Área</h2>
        <StatsRadar user={player} />
      </Card>

      {/* Achievements */}
      <Card>
        <h2 className="font-gaming font-bold text-gaming-text mb-4">🎖️ Logros Desbloqueados ({player.achievements.length})</h2>
        {player.achievements.length === 0 ? (
          <p className="text-sm text-gaming-muted font-body text-center py-4">Completa misiones para desbloquear logros</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {player.achievements.map(({ achievement, unlockedAt }) => {
              const color = RARITY_COLORS[achievement.rarity as AchievementRarity];
              return (
                <motion.div
                  key={achievement.id}
                  whileHover={{ scale: 1.03 }}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center"
                  style={{ borderColor: `${color}40`, backgroundColor: `${color}08` }}
                >
                  <span className="text-3xl">{achievement.iconEmoji}</span>
                  <p className="text-xs font-gaming font-bold text-gaming-text leading-tight">{achievement.name}</p>
                  <p className="text-[10px] font-gaming" style={{ color }}>
                    {RARITY_LABELS[achievement.rarity as string]}
                  </p>
                  <p className="text-[10px] text-gaming-muted">{formatRelativeTime(unlockedAt)}</p>
                </motion.div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Recent quests */}
      {player.quests.length > 0 && (
        <Card>
          <h2 className="font-gaming font-bold text-gaming-text mb-4">✅ Misiones Recientes</h2>
          <div className="space-y-2">
            {player.quests.map((quest) => (
              <div key={quest.id} className="flex items-center gap-3 p-2 rounded-xl bg-gaming-surface">
                <span className="text-lg">{CATEGORY_ICONS[quest.category]}</span>
                <span className="flex-1 text-sm font-body text-gaming-text truncate">{quest.title}</span>
                <span className="text-xs font-gaming" style={{ color: DIFFICULTY_COLORS[quest.difficulty] }}>
                  +{quest.xpReward} XP
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
