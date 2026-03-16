"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/stores/gameStore";
import { useSound } from "@/hooks/useSound";
import { RARITY_COLORS } from "@/lib/game-engine/achievements";
import { RARITY_LABELS } from "@/lib/constants";
import type { AchievementRarity } from "@/types";

export function AchievementPopup() {
  const { pendingAchievements, removePendingAchievement } = useGameStore();
  const { play } = useSound();

  const current = pendingAchievements[0] ?? null;

  useEffect(() => {
    if (current) {
      play("achievement");
      const timer = setTimeout(() => removePendingAchievement(current.id), 4000);
      return () => clearTimeout(timer);
    }
  }, [current?.id]);

  const rarityColor = current ? RARITY_COLORS[current.rarity as AchievementRarity] : "#9CA3AF";

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          key={current.id}
          className="fixed bottom-24 right-4 z-40 max-w-xs w-full md:bottom-8"
          initial={{ x: 120, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
          <div
            className="bg-gaming-card border rounded-xl p-4 flex items-center gap-3"
            style={{ borderColor: rarityColor, boxShadow: `0 0 20px ${rarityColor}30` }}
          >
            <div
              className="text-3xl w-12 h-12 flex items-center justify-center rounded-lg flex-shrink-0"
              style={{ backgroundColor: `${rarityColor}20` }}
            >
              {current.iconEmoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-gaming uppercase tracking-widest" style={{ color: rarityColor }}>
                🏆 {RARITY_LABELS[current.rarity as string] ?? current.rarity}
              </p>
              <p className="font-body font-bold text-gaming-text text-sm">{current.name}</p>
              <p className="text-xs text-gaming-muted line-clamp-1">{current.description}</p>
              {current.xpBonus > 0 && (
                <p className="text-xs text-gaming-primary font-gaming mt-0.5">+{current.xpBonus} XP bonus</p>
              )}
            </div>
            <button
              onClick={() => removePendingAchievement(current.id)}
              className="text-gaming-muted hover:text-gaming-text text-lg flex-shrink-0"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
