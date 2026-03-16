"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Achievement, GameNotification } from "@/types";

interface LevelUpData {
  oldLevel: number;
  newLevel: number;
  newTitle: string;
  titleColor: string;
}

interface GameState {
  soundEnabled: boolean;
  notifications: GameNotification[];
  showLevelUpModal: boolean;
  levelUpData: LevelUpData | null;
  pendingAchievements: Achievement[];
  xpGainAnimations: { id: string; xp: number; x: number; y: number }[];

  // Actions
  setSoundEnabled: (enabled: boolean) => void;
  addNotification: (notification: Omit<GameNotification, "id">) => void;
  removeNotification: (id: string) => void;
  triggerLevelUp: (data: LevelUpData) => void;
  closeLevelUpModal: () => void;
  addPendingAchievement: (achievement: Achievement) => void;
  removePendingAchievement: (id: string) => void;
  addXPAnimation: (xp: number, x?: number, y?: number) => void;
  clearXPAnimation: (id: string) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      notifications: [],
      showLevelUpModal: false,
      levelUpData: null,
      pendingAchievements: [],
      xpGainAnimations: [],

      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),

      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            ...state.notifications,
            { ...notification, id: crypto.randomUUID() },
          ].slice(-5),
        })),

      removeNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),

      triggerLevelUp: (data) =>
        set({ showLevelUpModal: true, levelUpData: data }),

      closeLevelUpModal: () =>
        set({ showLevelUpModal: false, levelUpData: null }),

      addPendingAchievement: (achievement) =>
        set((state) => ({
          pendingAchievements: [...state.pendingAchievements, achievement],
        })),

      removePendingAchievement: (id) =>
        set((state) => ({
          pendingAchievements: state.pendingAchievements.filter((a) => a.id !== id),
        })),

      addXPAnimation: (xp, x = 0, y = 0) =>
        set((state) => ({
          xpGainAnimations: [
            ...state.xpGainAnimations,
            { id: crypto.randomUUID(), xp, x, y },
          ],
        })),

      clearXPAnimation: (id) =>
        set((state) => ({
          xpGainAnimations: state.xpGainAnimations.filter((a) => a.id !== id),
        })),
    }),
    {
      name: "lifequest-game-store",
      partialize: (state) => ({ soundEnabled: state.soundEnabled }),
    }
  )
);
