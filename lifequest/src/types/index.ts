import type {
  User,
  Quest,
  Achievement,
  UserAchievement,
  QuestCategory,
  QuestDifficulty,
  QuestStatus,
  RecurringType,
  AchievementRarity,
} from "@prisma/client";

export type {
  User,
  Quest,
  Achievement,
  UserAchievement,
  QuestCategory,
  QuestDifficulty,
  QuestStatus,
  RecurringType,
  AchievementRarity,
};

export type PlayerProfile = User & {
  achievements: (UserAchievement & { achievement: Achievement })[];
  quests: Quest[];
};

export type QuestWithUser = Quest & { user: User };

export interface LevelInfo {
  level: number;
  currentXP: number;
  requiredXP: number;
  progress: number;
}

export interface RankInfo {
  minLevel: number;
  title: string;
  color: string;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  totalXP: number;
  level: number;
  currentStreak: number;
  rank: number;
}

export interface WeeklyLeaderboardEntry extends LeaderboardEntry {
  weeklyXP: number;
}

export interface CreateQuestInput {
  title: string;
  description?: string;
  category: QuestCategory;
  difficulty: QuestDifficulty;
  xpReward: number;
  isRecurring: boolean;
  recurringType?: RecurringType;
  dueDate?: string;
}

export interface CompleteQuestResponse {
  success: boolean;
  xpGained: number;
  newTotalXP: number;
  leveledUp: boolean;
  newLevel: number;
  streakBonus: boolean;
  multiplier: number;
  newAchievements: Achievement[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface RadarStat {
  category: string;
  label: string;
  value: number;
  icon: string;
}

export interface GameNotification {
  id: string;
  type: "xp" | "levelup" | "achievement" | "streak";
  message: string;
  data?: Record<string, unknown>;
}
