"use client";

import useSWR from "swr";
import { useState } from "react";
import type { Quest, CreateQuestInput, CompleteQuestResponse } from "@/types";
import { useGameStore } from "@/stores/gameStore";
import { getRankTitle } from "@/lib/game-engine/rank-titles";
import { getLevelFromTotalXP } from "@/lib/game-engine/level-system";

const fetcher = (url: string) =>
  fetch(url).then((res) => res.json()).then((json) => json.data ?? []);

export function useQuests(status = "ACTIVE") {
  const { data, error, isLoading, mutate } = useSWR<Quest[]>(
    `/api/quests?status=${status}`,
    fetcher
  );

  return { quests: data ?? [], isLoading, isError: !!error, mutate };
}

export function useCompleteQuest() {
  const [completing, setCompleting] = useState<string | null>(null);
  const { triggerLevelUp, addPendingAchievement, addXPAnimation, addNotification } = useGameStore();

  const completeQuest = async (questId: string, currentTotalXP: number, currentLevel: number) => {
    setCompleting(questId);
    try {
      const res = await fetch("/api/quests/complete", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ questId }),
      });
      const json = await res.json() as { success: boolean; data: CompleteQuestResponse };

      if (!json.success) throw new Error("Failed to complete quest");

      const result = json.data;

      // Trigger XP animation
      addXPAnimation(result.xpGained);

      // Trigger level up if applicable
      if (result.leveledUp) {
        const newRank = getRankTitle(result.newLevel);
        const oldRank = getRankTitle(currentLevel);
        triggerLevelUp({
          oldLevel:   currentLevel,
          newLevel:   result.newLevel,
          newTitle:   newRank.title,
          titleColor: newRank.color,
        });
      }

      // Queue new achievements
      for (const achievement of result.newAchievements) {
        addPendingAchievement(achievement);
      }

      addNotification({
        type:    "xp",
        message: `+${result.xpGained} XP${result.streakBonus ? ` (x${result.multiplier} streak!)` : ""}`,
      });

      return result;
    } finally {
      setCompleting(null);
    }
  };

  return { completeQuest, completing };
}

export function useCreateQuest() {
  const [creating, setCreating] = useState(false);

  const createQuest = async (input: CreateQuestInput): Promise<Quest | null> => {
    setCreating(true);
    try {
      const res = await fetch("/api/quests", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(input),
      });
      const json = await res.json() as { success: boolean; data: Quest };
      if (!json.success) throw new Error("Failed to create quest");
      return json.data;
    } finally {
      setCreating(false);
    }
  };

  return { createQuest, creating };
}
