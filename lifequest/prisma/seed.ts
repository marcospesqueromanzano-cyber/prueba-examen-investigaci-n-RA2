import { PrismaClient } from "@prisma/client";
import { ACHIEVEMENT_DEFINITIONS } from "../src/lib/game-engine/achievements";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Upsert all achievements
  for (const def of ACHIEVEMENT_DEFINITIONS) {
    await prisma.achievement.upsert({
      where: { code: def.code },
      update: {
        name:        def.name,
        description: def.description,
        iconEmoji:   def.iconEmoji,
        xpBonus:     def.xpBonus,
        rarity:      def.rarity,
        condition:   def.condition as object,
      },
      create: {
        code:        def.code,
        name:        def.name,
        description: def.description,
        iconEmoji:   def.iconEmoji,
        xpBonus:     def.xpBonus,
        rarity:      def.rarity,
        condition:   def.condition as object,
      },
    });
  }

  console.log(`✅ Seeded ${ACHIEVEMENT_DEFINITIONS.length} achievements`);

  // Create demo user
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@lifequest.app" },
    update: {},
    create: {
      id:           "demo-user-001",
      email:        "demo@lifequest.app",
      username:     "heroquest",
      displayName:  "Hero Quest",
      avatarUrl:    null,
      bio:          "Conquistando misiones desde el día 1 🗡️",
      totalXP:      1850,
      level:        8,
      currentLevelXP: 350,
      currentStreak:  5,
      longestStreak:  12,
      lastActiveDate: new Date(),
      statFitness:  420,
      statMind:     380,
      statSocial:   200,
      statCareer:   350,
      statCreative: 150,
      statWellness: 350,
    },
  });

  // Sample quests
  const sampleQuests = [
    { title: "Correr 5km", category: "FITNESS" as const,  difficulty: "HARD" as const,   xpReward: 100, status: "COMPLETED" as const },
    { title: "Leer 30 minutos", category: "MIND" as const, difficulty: "EASY" as const,   xpReward: 25,  status: "COMPLETED" as const },
    { title: "Meditar 10 min",  category: "WELLNESS" as const, difficulty: "EASY" as const, xpReward: 25, status: "COMPLETED" as const },
    { title: "Proyecto portfolio", category: "CAREER" as const, difficulty: "EPIC" as const, xpReward: 250, status: "ACTIVE" as const },
    { title: "Dibujar algo nuevo", category: "CREATIVE" as const, difficulty: "MEDIUM" as const, xpReward: 50, status: "ACTIVE" as const },
    { title: "Llamar a un amigo", category: "SOCIAL" as const, difficulty: "EASY" as const, xpReward: 25, status: "ACTIVE" as const },
  ];

  for (const q of sampleQuests) {
    await prisma.quest.create({
      data: {
        userId:      demoUser.id,
        title:       q.title,
        category:    q.category,
        difficulty:  q.difficulty,
        xpReward:    q.xpReward,
        status:      q.status,
        completedAt: q.status === "COMPLETED" ? new Date() : null,
      },
    });
  }

  // Unlock first_quest achievement for demo user
  const firstQuestAchievement = await prisma.achievement.findUnique({
    where: { code: "first_quest" },
  });

  if (firstQuestAchievement) {
    await prisma.userAchievement.upsert({
      where: {
        userId_achievementId: {
          userId:        demoUser.id,
          achievementId: firstQuestAchievement.id,
        },
      },
      update: {},
      create: {
        userId:        demoUser.id,
        achievementId: firstQuestAchievement.id,
      },
    });
  }

  console.log("✅ Demo user and quests created");
  console.log("🎮 Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
