import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getLevelFromTotalXP } from "@/lib/game-engine/level-system";
import { getRankTitle } from "@/lib/game-engine/rank-titles";
import { RARITY_COLORS } from "@/lib/game-engine/achievements";
import { RARITY_LABELS, DIFFICULTY_COLORS, CATEGORY_ICONS } from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { XPBar } from "@/components/game/XPBar";
import { LevelBadge } from "@/components/game/LevelBadge";
import { StatsRadar } from "@/components/game/StatsRadar";
import type { AchievementRarity } from "@/types";

interface Props {
  params: { username: string };
}

export default async function PublicProfilePage({ params }: Props) {
  const profile = await prisma.user.findFirst({
    where: {
      username:      params.username.toLowerCase(),
      profilePublic: true,
    },
    include: {
      achievements: { include: { achievement: true }, orderBy: { unlockedAt: "desc" } },
      quests:       { where: { status: "COMPLETED" }, orderBy: { completedAt: "desc" }, take: 10 },
    },
  });

  if (!profile) notFound();

  const levelInfo = getLevelFromTotalXP(profile.totalXP);
  const rankInfo  = getRankTitle(profile.level);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card glow="primary">
        <div className="flex items-start gap-5">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl bg-gaming-surface border-2 flex-shrink-0"
            style={{ borderColor: rankInfo.color, boxShadow: `0 0 20px ${rankInfo.color}30` }}
          >
            {profile.avatarUrl ?? profile.displayName.charAt(0)}
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-gaming font-black text-gaming-text">{profile.displayName}</h1>
            <p className="text-sm text-gaming-muted font-body">@{profile.username}</p>
            {profile.bio && <p className="text-sm text-gaming-muted mt-1">{profile.bio}</p>}
            <p className="font-gaming font-bold text-sm mt-2" style={{ color: rankInfo.color }}>{rankInfo.title}</p>
          </div>

          <LevelBadge level={profile.level} rankInfo={rankInfo} size="md" showTitle />
        </div>
        <div className="mt-4">
          <XPBar levelInfo={levelInfo} />
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Nivel",    value: profile.level,                color: "text-gaming-primary" },
          { label: "Racha",    value: `🔥 ${profile.currentStreak}`, color: "text-gaming-accent" },
          { label: "Logros",   value: profile.achievements.length,  color: "text-gaming-secondary" },
        ].map((stat) => (
          <Card key={stat.label} className="text-center p-3">
            <p className={`text-2xl font-gaming font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-[10px] font-gaming text-gaming-muted uppercase">{stat.label}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="font-gaming font-bold text-gaming-text mb-2">📊 Estadísticas</h2>
        <StatsRadar user={profile} />
      </Card>

      {profile.achievements.length > 0 && (
        <Card>
          <h2 className="font-gaming font-bold text-gaming-text mb-4">🎖️ Logros ({profile.achievements.length})</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {profile.achievements.map(({ achievement }) => {
              const color = RARITY_COLORS[achievement.rarity as AchievementRarity];
              return (
                <div
                  key={achievement.id}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl border text-center"
                  style={{ borderColor: `${color}40`, backgroundColor: `${color}08` }}
                >
                  <span className="text-2xl">{achievement.iconEmoji}</span>
                  <p className="text-[10px] font-gaming text-gaming-text leading-tight">{achievement.name}</p>
                  <p className="text-[10px] font-gaming" style={{ color }}>{RARITY_LABELS[achievement.rarity as string]}</p>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
