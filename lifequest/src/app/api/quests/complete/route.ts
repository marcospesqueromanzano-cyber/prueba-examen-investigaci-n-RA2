import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { getLevelFromTotalXP } from "@/lib/game-engine/level-system";
import { calculateXPReward } from "@/lib/game-engine/xp-calculator";
import { calculateNewStreak } from "@/lib/game-engine/streak-tracker";
import { checkAchievements } from "@/lib/game-engine/achievements";
import type { ApiResponse, CompleteQuestResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 });

    const { questId } = await request.json() as { questId: string };
    if (!questId) return NextResponse.json<ApiResponse>({ success: false, error: "questId required" }, { status: 400 });

    const quest = await prisma.quest.findFirst({
      where: { id: questId, userId: user.id, status: "ACTIVE" },
    });
    if (!quest) return NextResponse.json<ApiResponse>({ success: false, error: "Quest not found or already completed" }, { status: 404 });

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: { achievements: true },
    });
    if (!dbUser) return NextResponse.json<ApiResponse>({ success: false, error: "User not found" }, { status: 404 });

    // Calculate streak
    const { newStreak } = calculateNewStreak(dbUser.lastActiveDate, dbUser.currentStreak);

    // Calculate XP with streak multiplier
    const { xp: xpGained, streakBonus, multiplier } = calculateXPReward(quest.xpReward, newStreak);

    const oldLevel = dbUser.level;
    const newTotalXP = dbUser.totalXP + xpGained;
    const levelInfo = getLevelFromTotalXP(newTotalXP);
    const leveledUp = levelInfo.level > oldLevel;

    // Category stat increment
    const categoryStatMap: Record<string, string> = {
      FITNESS:  "statFitness",
      MIND:     "statMind",
      SOCIAL:   "statSocial",
      CAREER:   "statCareer",
      CREATIVE: "statCreative",
      WELLNESS: "statWellness",
    };
    const statField = categoryStatMap[quest.category];

    // Update quest as completed
    await prisma.quest.update({
      where: { id: questId },
      data: { status: "COMPLETED", completedAt: new Date(), streakBonus },
    });

    // Update user stats
    await prisma.user.update({
      where: { id: user.id },
      data: {
        totalXP:        newTotalXP,
        level:          levelInfo.level,
        currentLevelXP: levelInfo.currentXP,
        currentStreak:  newStreak,
        longestStreak:  Math.max(dbUser.longestStreak, newStreak),
        lastActiveDate: new Date(),
        [statField]:    { increment: xpGained },
      },
    });

    // Check achievements
    const completedQuests = await prisma.quest.count({
      where: { userId: user.id, status: "COMPLETED" },
    });

    const categoryCompletions: Record<string, number> = {};
    const catCounts = await prisma.quest.groupBy({
      by: ["category"],
      where: { userId: user.id, status: "COMPLETED" },
      _count: { category: true },
    });
    for (const row of catCounts) {
      categoryCompletions[row.category] = row._count.category;
    }

    const unlockedCodes = new Set(dbUser.achievements.map((ua) => {
      // We need to get achievement codes — fetch them
      return ua.achievementId;
    }));

    // Re-fetch with achievement codes
    const userAchievementsWithCodes = await prisma.userAchievement.findMany({
      where: { userId: user.id },
      include: { achievement: true },
    });
    const unlockedCodeSet = new Set(userAchievementsWithCodes.map((ua) => ua.achievement.code));

    const newlyUnlocked = checkAchievements(
      { questCount: completedQuests, streak: newStreak, level: levelInfo.level, categoryCompletions },
      unlockedCodeSet
    );

    const newAchievements = [];
    for (const def of newlyUnlocked) {
      const achievement = await prisma.achievement.findUnique({ where: { code: def.code } });
      if (achievement) {
        await prisma.userAchievement.create({
          data: { userId: user.id, achievementId: achievement.id },
        });
        // Add xpBonus if any
        if (achievement.xpBonus > 0) {
          const bonusLevelInfo = getLevelFromTotalXP(newTotalXP + achievement.xpBonus);
          await prisma.user.update({
            where: { id: user.id },
            data: {
              totalXP:        { increment: achievement.xpBonus },
              level:          bonusLevelInfo.level,
              currentLevelXP: bonusLevelInfo.currentXP,
            },
          });
        }
        newAchievements.push(achievement);
      }
    }

    const response: CompleteQuestResponse = {
      success:         true,
      xpGained,
      newTotalXP,
      leveledUp,
      newLevel:        levelInfo.level,
      streakBonus,
      multiplier,
      newAchievements,
    };

    return NextResponse.json<ApiResponse<CompleteQuestResponse>>({ success: true, data: response });
  } catch (error) {
    console.error("[POST /api/quests/complete]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
