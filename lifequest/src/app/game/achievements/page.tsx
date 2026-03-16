"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { usePlayer } from "@/hooks/usePlayer";
import { ACHIEVEMENT_DEFINITIONS, RARITY_COLORS } from "@/lib/game-engine/achievements";
import { RARITY_LABELS } from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import type { AchievementRarity } from "@/types";

type RarityFilter = "ALL" | AchievementRarity;

export default function AchievementsPage() {
  const { player, isLoading } = usePlayer();
  const [filter, setFilter] = useState<RarityFilter>("ALL");

  const unlockedCodes = new Set(
    player?.achievements.map((ua) => ua.achievement.code) ?? []
  );

  const filtered = filter === "ALL"
    ? ACHIEVEMENT_DEFINITIONS
    : ACHIEVEMENT_DEFINITIONS.filter((a) => a.rarity === filter);

  const unlockedCount   = ACHIEVEMENT_DEFINITIONS.filter((a) => unlockedCodes.has(a.code)).length;
  const progressPercent = Math.floor((unlockedCount / ACHIEVEMENT_DEFINITIONS.length) * 100);

  const rarityFilters: { key: RarityFilter; label: string }[] = [
    { key: "ALL",       label: "Todos" },
    { key: "COMMON",    label: "Común" },
    { key: "UNCOMMON",  label: "Infrecuente" },
    { key: "RARE",      label: "Raro" },
    { key: "EPIC",      label: "Épico" },
    { key: "LEGENDARY", label: "Legendario" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-gaming font-black text-gaming-text flex items-center gap-2">
          🎖️ <span>Logros</span>
        </h1>
        <p className="text-sm text-gaming-muted font-body mt-1">
          {unlockedCount}/{ACHIEVEMENT_DEFINITIONS.length} desbloqueados
        </p>
      </div>

      {/* Progress bar */}
      <Card>
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-gaming text-gaming-muted uppercase tracking-wide">Progreso global</span>
          <span className="text-sm font-gaming font-bold text-gaming-accent">{progressPercent}%</span>
        </div>
        <div className="h-3 bg-gaming-border rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-xp-gradient rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        <p className="text-xs text-gaming-muted font-body mt-1">{unlockedCount} desbloqueados de {ACHIEVEMENT_DEFINITIONS.length}</p>
      </Card>

      {/* Rarity filter */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {rarityFilters.map(({ key, label }) => {
          const color = key !== "ALL" ? RARITY_COLORS[key as AchievementRarity] : "#64748B";
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-gaming whitespace-nowrap flex-shrink-0 border transition-all ${
                filter === key ? "opacity-100" : "opacity-50 hover:opacity-75"
              }`}
              style={{
                borderColor:     `${color}60`,
                color:           filter === key ? color : "#64748B",
                backgroundColor: filter === key ? `${color}20` : undefined,
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Achievement grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filtered.map((achievement, idx) => {
          const isUnlocked = unlockedCodes.has(achievement.code);
          const rarityColor = RARITY_COLORS[achievement.rarity];
          const unlockedData = player?.achievements.find((ua) => ua.achievement.code === achievement.code);

          return (
            <motion.div
              key={achievement.code}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className={`flex gap-3 p-4 rounded-xl border transition-all ${
                isUnlocked
                  ? "border-opacity-100"
                  : "opacity-40 grayscale"
              }`}
              style={{
                borderColor:     isUnlocked ? `${rarityColor}60` : "#2A2A3E",
                backgroundColor: isUnlocked ? `${rarityColor}08` : undefined,
              }}
            >
              <span className="text-3xl flex-shrink-0">{achievement.iconEmoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1">
                  <p className={`text-sm font-gaming font-bold ${isUnlocked ? "text-gaming-text" : "text-gaming-muted"}`}>
                    {achievement.name}
                  </p>
                  {isUnlocked && (
                    <span className="text-gaming-success text-xs flex-shrink-0">✓</span>
                  )}
                </div>
                <p className="text-xs text-gaming-muted font-body mt-0.5">{achievement.description}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span
                    className="text-[10px] font-gaming px-1.5 py-0.5 rounded-full"
                    style={{ color: rarityColor, backgroundColor: `${rarityColor}20` }}
                  >
                    {RARITY_LABELS[achievement.rarity]}
                  </span>
                  {achievement.xpBonus > 0 && (
                    <span className="text-[10px] font-gaming text-gaming-primary">+{achievement.xpBonus} XP</span>
                  )}
                  {isUnlocked && unlockedData && (
                    <span className="text-[10px] text-gaming-muted ml-auto">
                      {new Date(unlockedData.unlockedAt).toLocaleDateString("es-ES")}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
