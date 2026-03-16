import { AchievementRarity } from "@prisma/client";

export interface AchievementDefinition {
  code: string;
  name: string;
  description: string;
  iconEmoji: string;
  xpBonus: number;
  rarity: AchievementRarity;
  condition: AchievementCondition;
}

export type AchievementCondition =
  | { type: "quest_count"; value: number }
  | { type: "streak"; value: number }
  | { type: "level"; value: number }
  | { type: "all_categories"; value: 1 }
  | { type: "category_count"; category: string; value: number };

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  // COMMON
  {
    code: "first_quest",
    name: "Primer Paso",
    description: "Completa tu primera misión",
    iconEmoji: "🥾",
    xpBonus: 0,
    rarity: "COMMON",
    condition: { type: "quest_count", value: 1 },
  },
  {
    code: "streak_3",
    name: "Constante",
    description: "Mantén una racha de 3 días",
    iconEmoji: "🔥",
    xpBonus: 25,
    rarity: "COMMON",
    condition: { type: "streak", value: 3 },
  },
  {
    code: "all_categories",
    name: "Explorador",
    description: "Completa al menos 1 misión de cada categoría",
    iconEmoji: "🗺️",
    xpBonus: 50,
    rarity: "COMMON",
    condition: { type: "all_categories", value: 1 },
  },
  // UNCOMMON
  {
    code: "streak_7",
    name: "Semana de Fuego",
    description: "Mantén una racha de 7 días",
    iconEmoji: "⚡",
    xpBonus: 75,
    rarity: "UNCOMMON",
    condition: { type: "streak", value: 7 },
  },
  {
    code: "quest_10",
    name: "Decena",
    description: "Completa 10 misiones",
    iconEmoji: "⚔️",
    xpBonus: 50,
    rarity: "UNCOMMON",
    condition: { type: "quest_count", value: 10 },
  },
  {
    code: "category_specialist",
    name: "Especialista",
    description: "Completa 20 misiones de una misma categoría",
    iconEmoji: "🎯",
    xpBonus: 100,
    rarity: "UNCOMMON",
    condition: { type: "category_count", category: "ANY", value: 20 },
  },
  // RARE
  {
    code: "streak_14",
    name: "Quincena Imparable",
    description: "Mantén una racha de 14 días",
    iconEmoji: "💎",
    xpBonus: 150,
    rarity: "RARE",
    condition: { type: "streak", value: 14 },
  },
  {
    code: "quest_50",
    name: "Medio Centenar",
    description: "Completa 50 misiones",
    iconEmoji: "🏅",
    xpBonus: 150,
    rarity: "RARE",
    condition: { type: "quest_count", value: 50 },
  },
  {
    code: "level_10",
    name: "Ascenso Rápido",
    description: "Llega al nivel 10",
    iconEmoji: "🚀",
    xpBonus: 100,
    rarity: "RARE",
    condition: { type: "level", value: 10 },
  },
  // EPIC
  {
    code: "streak_30",
    name: "Mes de Hierro",
    description: "Mantén una racha de 30 días",
    iconEmoji: "🛡️",
    xpBonus: 500,
    rarity: "EPIC",
    condition: { type: "streak", value: 30 },
  },
  {
    code: "quest_100",
    name: "Centenario",
    description: "Completa 100 misiones",
    iconEmoji: "💯",
    xpBonus: 300,
    rarity: "EPIC",
    condition: { type: "quest_count", value: 100 },
  },
  {
    code: "level_25",
    name: "Élite",
    description: "Llega al nivel 25",
    iconEmoji: "👑",
    xpBonus: 500,
    rarity: "EPIC",
    condition: { type: "level", value: 25 },
  },
  // LEGENDARY
  {
    code: "streak_100",
    name: "Inquebrantable",
    description: "Mantén una racha de 100 días",
    iconEmoji: "⚜️",
    xpBonus: 2000,
    rarity: "LEGENDARY",
    condition: { type: "streak", value: 100 },
  },
  {
    code: "level_50",
    name: "Legendario",
    description: "Llega al nivel 50",
    iconEmoji: "🌟",
    xpBonus: 1000,
    rarity: "LEGENDARY",
    condition: { type: "level", value: 50 },
  },
  {
    code: "quest_500",
    name: "El Incansable",
    description: "Completa 500 misiones",
    iconEmoji: "🏆",
    xpBonus: 2000,
    rarity: "LEGENDARY",
    condition: { type: "quest_count", value: 500 },
  },
];

export interface PlayerStats {
  questCount: number;
  streak: number;
  level: number;
  categoryCompletions: Record<string, number>;
}

export function checkAchievements(
  stats: PlayerStats,
  unlockedCodes: Set<string>
): AchievementDefinition[] {
  const newlyUnlocked: AchievementDefinition[] = [];

  for (const achievement of ACHIEVEMENT_DEFINITIONS) {
    if (unlockedCodes.has(achievement.code)) continue;

    const { condition } = achievement;

    let unlocked = false;
    if (condition.type === "quest_count") {
      unlocked = stats.questCount >= condition.value;
    } else if (condition.type === "streak") {
      unlocked = stats.streak >= condition.value;
    } else if (condition.type === "level") {
      unlocked = stats.level >= condition.value;
    } else if (condition.type === "all_categories") {
      const categories = ["FITNESS", "MIND", "SOCIAL", "CAREER", "CREATIVE", "WELLNESS"];
      unlocked = categories.every((cat) => (stats.categoryCompletions[cat] ?? 0) >= 1);
    } else if (condition.type === "category_count") {
      if (condition.category === "ANY") {
        unlocked = Object.values(stats.categoryCompletions).some((v) => v >= condition.value);
      } else {
        unlocked = (stats.categoryCompletions[condition.category] ?? 0) >= condition.value;
      }
    }

    if (unlocked) {
      newlyUnlocked.push(achievement);
    }
  }

  return newlyUnlocked;
}

export const RARITY_COLORS: Record<AchievementRarity, string> = {
  COMMON:    "#9CA3AF",
  UNCOMMON:  "#10B981",
  RARE:      "#3B82F6",
  EPIC:      "#A855F7",
  LEGENDARY: "#FFD700",
};
