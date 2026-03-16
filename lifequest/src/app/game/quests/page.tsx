"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useQuests, useCompleteQuest } from "@/hooks/useQuests";
import { usePlayer } from "@/hooks/usePlayer";
import { QuestCard } from "@/components/game/QuestCard";
import { Button } from "@/components/ui/Button";
import { QuestCardSkeleton } from "@/components/ui/Skeleton";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";

type FilterTab = "ACTIVE" | "COMPLETED" | "ARCHIVED";
type CategoryFilter = "ALL" | string;

export default function QuestsPage() {
  const [tab, setTab] = useState<FilterTab>("ACTIVE");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const { quests, isLoading, mutate } = useQuests(tab);
  const { player } = usePlayer();
  const { completeQuest, completing } = useCompleteQuest();

  const handleComplete = async (questId: string) => {
    if (!player) return;
    await completeQuest(questId, player.totalXP, player.level);
    mutate();
  };

  const categories = ["ALL", "FITNESS", "MIND", "SOCIAL", "CAREER", "CREATIVE", "WELLNESS"];

  const filtered = categoryFilter === "ALL"
    ? quests
    : quests.filter((q) => q.category === categoryFilter);

  const tabs: { key: FilterTab; label: string; icon: string }[] = [
    { key: "ACTIVE",    label: "Activas",    icon: "⚔️" },
    { key: "COMPLETED", label: "Completadas", icon: "✅" },
    { key: "ARCHIVED",  label: "Archivadas",  icon: "📦" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-gaming font-black text-gaming-text">
          ⚔️ Misiones
        </h1>
        <Link href="/game/quests/new">
          <Button size="sm">+ Nueva Misión</Button>
        </Link>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 bg-gaming-surface rounded-xl p-1 border border-gaming-border">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => { setTab(t.key); setCategoryFilter("ALL"); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-gaming font-semibold transition-all ${
              tab === t.key
                ? "bg-gaming-primary/20 text-gaming-primary border border-gaming-primary/30"
                : "text-gaming-muted hover:text-gaming-text"
            }`}
          >
            <span>{t.icon}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-gaming whitespace-nowrap transition-all flex-shrink-0 border ${
              categoryFilter === cat
                ? "bg-gaming-secondary/20 text-gaming-secondary border-gaming-secondary/40"
                : "text-gaming-muted border-gaming-border hover:border-gaming-muted"
            }`}
          >
            {cat !== "ALL" && <span>{CATEGORY_ICONS[cat]}</span>}
            {cat === "ALL" ? "Todas" : CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Quest list */}
      <div className="space-y-2">
        {isLoading ? (
          [...Array(4)].map((_, i) => <QuestCardSkeleton key={i} />)
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-gaming-card border border-gaming-border rounded-xl">
            <p className="text-3xl mb-2">
              {tab === "ACTIVE" ? "🗡️" : tab === "COMPLETED" ? "🏆" : "📦"}
            </p>
            <p className="text-gaming-muted font-body text-sm">
              {tab === "ACTIVE" ? "No hay misiones activas" : tab === "COMPLETED" ? "Aún no has completado misiones" : "No hay misiones archivadas"}
            </p>
            {tab === "ACTIVE" && (
              <Link href="/game/quests/new" className="mt-3 inline-block text-sm font-gaming text-gaming-primary hover:underline">
                Crear misión →
              </Link>
            )}
          </div>
        ) : (
          <AnimatePresence>
            {filtered.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                onComplete={tab === "ACTIVE" ? handleComplete : undefined}
                isCompleting={completing === quest.id}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
