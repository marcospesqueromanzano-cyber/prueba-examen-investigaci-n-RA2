"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePlayer } from "@/hooks/usePlayer";
import { useQuests, useCompleteQuest } from "@/hooks/useQuests";
import { QuestCard } from "@/components/game/QuestCard";
import { DailyStreakCounter } from "@/components/game/DailyStreakCounter";
import { XPBar } from "@/components/game/XPBar";
import { Card } from "@/components/ui/Card";
import { QuestCardSkeleton } from "@/components/ui/Skeleton";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";
import { getWeekDays } from "@/lib/utils";
import { useMemo } from "react";

function WeeklySummary({ completedDates }: { completedDates: Date[] }) {
  const days = getWeekDays();
  const today = new Date();

  return (
    <div className="grid grid-cols-7 gap-1">
      {days.map(({ label, date }) => {
        const isToday = date.toDateString() === today.toDateString();
        const isDone  = completedDates.some((d) => d.toDateString() === date.toDateString());
        const isPast  = date < today && !isToday;

        return (
          <div key={label} className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-gaming text-gaming-muted">{label}</span>
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm transition-all ${
                isDone
                  ? "bg-gaming-success/20 border border-gaming-success/50 text-gaming-success"
                  : isToday
                  ? "border border-gaming-primary/40 text-gaming-primary bg-gaming-primary/5"
                  : isPast
                  ? "bg-gaming-surface border border-gaming-border text-gaming-muted"
                  : "bg-gaming-surface border border-gaming-border/50 text-gaming-muted/50"
              }`}
            >
              {isDone ? "✓" : isToday ? "●" : "○"}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function DashboardPage() {
  const { player, levelInfo, rankInfo, isLoading: playerLoading } = usePlayer();
  const { quests, isLoading: questsLoading, mutate } = useQuests("ACTIVE");
  const { quests: completedQuests } = useQuests("COMPLETED");
  const { completeQuest, completing } = useCompleteQuest();

  const completedDates = useMemo(
    () => completedQuests.map((q) => new Date(q.completedAt!)).filter(Boolean),
    [completedQuests]
  );

  const weeklyXP = useMemo(() => {
    const monday = new Date();
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    monday.setHours(0, 0, 0, 0);
    return completedQuests
      .filter((q) => q.completedAt && new Date(q.completedAt) >= monday)
      .reduce((sum, q) => sum + q.xpReward, 0);
  }, [completedQuests]);

  const handleComplete = async (questId: string) => {
    if (!player) return;
    await completeQuest(questId, player.totalXP, player.level);
    mutate();
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Buenos días";
    if (h < 18) return "Buenas tardes";
    return "Buenas noches";
  };

  const statItems = useMemo(() => {
    if (!player) return [];
    return [
      { key: "FITNESS",  value: player.statFitness },
      { key: "MIND",     value: player.statMind },
      { key: "CAREER",   value: player.statCareer },
      { key: "WELLNESS", value: player.statWellness },
    ].sort((a, b) => b.value - a.value).slice(0, 4);
  }, [player]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            {player ? (
              <>
                <h2 className="text-2xl font-gaming font-bold text-gaming-text">
                  {greeting()},{" "}
                  <span className="text-gaming-primary">{player.displayName.split(" ")[0]}</span> 👋
                </h2>
                {rankInfo && (
                  <p className="text-sm font-gaming mt-0.5" style={{ color: rankInfo.color }}>
                    Nivel {player.level} — {rankInfo.title}
                  </p>
                )}
              </>
            ) : (
              <div className="h-8 w-48 bg-gaming-surface animate-pulse rounded" />
            )}
          </div>
          {player && (
            <DailyStreakCounter streak={player.currentStreak} />
          )}
        </div>

        {/* XP Bar (visible on mobile in dashboard) */}
        {levelInfo && (
          <div className="mt-4 md:hidden">
            <XPBar levelInfo={levelInfo} />
          </div>
        )}
      </motion.div>

      {/* Main grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Active quests */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-gaming font-bold text-gaming-text flex items-center gap-2">
              📋 <span>Misiones Activas</span>
            </h3>
            <Link href="/game/quests/new" className="text-xs font-gaming text-gaming-primary hover:underline">
              + Nueva
            </Link>
          </div>

          <div className="space-y-2">
            {questsLoading ? (
              [...Array(3)].map((_, i) => <QuestCardSkeleton key={i} />)
            ) : quests.length === 0 ? (
              <Card className="text-center py-8">
                <p className="text-3xl mb-2">🗡️</p>
                <p className="text-gaming-muted font-body text-sm">No tienes misiones activas</p>
                <Link
                  href="/game/quests/new"
                  className="mt-3 inline-block text-sm font-gaming text-gaming-primary hover:underline"
                >
                  Crear primera misión →
                </Link>
              </Card>
            ) : (
              quests.slice(0, 5).map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onComplete={handleComplete}
                  isCompleting={completing === quest.id}
                />
              ))
            )}

            {quests.length > 5 && (
              <Link href="/game/quests" className="block text-center text-xs font-gaming text-gaming-primary hover:underline py-2">
                Ver todas las misiones ({quests.length}) →
              </Link>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Weekly summary */}
          <Card>
            <h3 className="font-gaming font-bold text-gaming-text mb-4 flex items-center gap-2">
              📊 Resumen Semanal
            </h3>
            <WeeklySummary completedDates={completedDates} />
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-gaming-surface rounded-xl p-3 text-center">
                <p className="text-xl font-gaming font-black text-gaming-primary">{weeklyXP}</p>
                <p className="text-[10px] text-gaming-muted font-gaming uppercase">XP esta semana</p>
              </div>
              <div className="bg-gaming-surface rounded-xl p-3 text-center">
                <p className="text-xl font-gaming font-black text-gaming-secondary">
                  {completedQuests.filter((q) => {
                    const monday = new Date();
                    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
                    monday.setHours(0, 0, 0, 0);
                    return q.completedAt && new Date(q.completedAt) >= monday;
                  }).length}
                </p>
                <p className="text-[10px] text-gaming-muted font-gaming uppercase">Completadas</p>
              </div>
            </div>
          </Card>

          {/* Top stats */}
          {player && statItems.some((s) => s.value > 0) && (
            <Card>
              <h3 className="font-gaming font-bold text-gaming-text mb-3 flex items-center gap-2">
                ⚡ Tus Mejores Stats
              </h3>
              <div className="space-y-2">
                {statItems.map((stat) => (
                  <div key={stat.key} className="flex items-center gap-3">
                    <span className="text-lg">{CATEGORY_ICONS[stat.key]}</span>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-0.5">
                        <span className="text-xs font-body text-gaming-muted">{CATEGORY_LABELS[stat.key]}</span>
                        <span className="text-xs font-gaming text-gaming-primary">{stat.value} XP</span>
                      </div>
                      <div className="h-1.5 bg-gaming-border rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-xp-gradient rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((stat.value / Math.max(...statItems.map((s) => s.value))) * 100, 100)}%` }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-3">
            <Link href="/game/leaderboard">
              <motion.div whileHover={{ scale: 1.02 }} className="bg-gaming-card border border-gaming-border rounded-xl p-4 text-center hover:border-gaming-accent/40 transition-all">
                <span className="text-2xl">🏆</span>
                <p className="text-xs font-gaming text-gaming-text mt-1">Ranking</p>
              </motion.div>
            </Link>
            <Link href="/game/achievements">
              <motion.div whileHover={{ scale: 1.02 }} className="bg-gaming-card border border-gaming-border rounded-xl p-4 text-center hover:border-gaming-secondary/40 transition-all">
                <span className="text-2xl">🎖️</span>
                <p className="text-xs font-gaming text-gaming-text mt-1">Logros</p>
              </motion.div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
