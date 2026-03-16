"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORY_ICONS, CATEGORY_LABELS, DIFFICULTY_LABELS, DIFFICULTY_COLORS } from "@/lib/constants";
import type { Quest } from "@/types";

interface QuestCardProps {
  quest: Quest;
  onComplete?: (questId: string) => Promise<void>;
  isCompleting?: boolean;
}

export function QuestCard({ quest, onComplete, isCompleting = false }: QuestCardProps) {
  const [completed, setCompleted] = useState(false);

  const categoryIcon  = CATEGORY_ICONS[quest.category] ?? "📋";
  const categoryLabel = CATEGORY_LABELS[quest.category] ?? quest.category;
  const diffLabel     = DIFFICULTY_LABELS[quest.difficulty] ?? quest.difficulty;
  const diffColor     = DIFFICULTY_COLORS[quest.difficulty] ?? "#9CA3AF";

  const isActive = quest.status === "ACTIVE";

  const handleComplete = async () => {
    if (!onComplete || completed || isCompleting) return;
    setCompleted(true);
    try {
      await onComplete(quest.id);
    } catch {
      setCompleted(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40, scale: 0.95 }}
      whileHover={{ scale: 1.01, y: -2 }}
      className="relative rounded-lg border border-gaming-border bg-gaming-card p-4 group cursor-default"
      style={{ boxShadow: isActive ? "0 0 0 1px rgba(0,240,255,0.05)" : undefined }}
    >
      {/* Completed overlay */}
      <AnimatePresence>
        {completed && (
          <motion.div
            className="absolute inset-0 rounded-lg bg-gaming-success/10 flex items-center justify-center z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.span
              className="text-4xl"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.4, 1] }}
              transition={{ duration: 0.4 }}
            >
              ✓
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-start gap-3">
        {/* Category icon */}
        <div className="text-2xl w-10 h-10 flex items-center justify-center bg-gaming-surface rounded-lg flex-shrink-0">
          {categoryIcon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-body font-semibold text-gaming-text leading-tight ${quest.status === "COMPLETED" ? "line-through text-gaming-muted" : ""}`}>
              {quest.title}
            </h3>
            <span
              className="text-xs font-gaming font-bold px-2 py-0.5 rounded-full flex-shrink-0 border"
              style={{ color: diffColor, borderColor: `${diffColor}60`, backgroundColor: `${diffColor}15` }}
            >
              +{quest.xpReward} XP
            </span>
          </div>

          {quest.description && (
            <p className="text-xs text-gaming-muted mt-0.5 line-clamp-2">{quest.description}</p>
          )}

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-[10px] font-body text-gaming-muted bg-gaming-surface px-2 py-0.5 rounded-full">
              {categoryLabel}
            </span>
            <span
              className="text-[10px] font-body px-2 py-0.5 rounded-full"
              style={{ color: diffColor, backgroundColor: `${diffColor}20` }}
            >
              {diffLabel}
            </span>
            {quest.isRecurring && (
              <span className="text-[10px] font-body text-gaming-muted bg-gaming-surface px-2 py-0.5 rounded-full">
                🔄 {quest.recurringType === "DAILY" ? "Diaria" : "Semanal"}
              </span>
            )}
            {quest.dueDate && (
              <span className="text-[10px] font-body text-gaming-accent bg-gaming-surface px-2 py-0.5 rounded-full">
                📅 {new Date(quest.dueDate).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Complete button */}
      {isActive && onComplete && (
        <motion.button
          onClick={handleComplete}
          disabled={isCompleting || completed}
          whileTap={{ scale: 0.96 }}
          className="mt-3 w-full py-1.5 text-sm font-gaming font-semibold rounded-lg border border-gaming-primary/40 text-gaming-primary bg-gaming-primary/5 hover:bg-gaming-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ textShadow: "0 0 8px rgba(0,240,255,0.5)" }}
        >
          {isCompleting ? "Completando..." : "✓ Completar"}
        </motion.button>
      )}
    </motion.div>
  );
}
