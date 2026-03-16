"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { LeaderboardRow } from "@/components/game/LeaderboardRow";
import { Card } from "@/components/ui/Card";
import { PlayerCardSkeleton } from "@/components/ui/Skeleton";
import { usePlayer } from "@/hooks/usePlayer";

export default function LeaderboardPage() {
  const [type, setType] = useState<"all-time" | "weekly">("all-time");
  const { entries, currentUser, isLoading } = useLeaderboard(type);
  const { player } = usePlayer();

  const userInList = entries.find((e) => e.id === player?.id);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-gaming font-black text-gaming-text flex items-center gap-2">
          🏆 <span>Ranking Global</span>
        </h1>
        <p className="text-sm text-gaming-muted font-body mt-1">Compite con aventureros de todo el mundo</p>
      </div>

      {/* Type toggle */}
      <div className="flex gap-1 bg-gaming-surface rounded-xl p-1 border border-gaming-border">
        {[
          { key: "all-time" as const, label: "🏆 Todo el tiempo" },
          { key: "weekly" as const,   label: "⚡ Esta semana" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setType(t.key)}
            className={`flex-1 py-2 rounded-lg text-xs font-gaming font-semibold transition-all ${
              type === t.key
                ? "bg-gaming-accent/20 text-gaming-accent border border-gaming-accent/30"
                : "text-gaming-muted hover:text-gaming-text"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Top 3 podium */}
      {!isLoading && entries.length >= 3 && (
        <div className="grid grid-cols-3 gap-3">
          {[entries[1], entries[0], entries[2]].map((entry, idx) => {
            if (!entry) return null;
            const podiumOrder = [2, 1, 3];
            const heights = ["h-16", "h-20", "h-14"];
            const colors = ["#9CA3AF", "#FFD700", "#CD7F32"];
            const medals = ["🥈", "🥇", "🥉"];

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex flex-col items-center gap-1"
              >
                <div className="text-2xl">{entry.avatarUrl ?? entry.displayName.charAt(0)}</div>
                <p className="text-xs font-body font-semibold text-gaming-text truncate max-w-[80px] text-center">
                  {entry.displayName}
                </p>
                <p className="text-xs font-gaming text-gaming-primary">{entry.totalXP.toLocaleString()}</p>
                <div
                  className={`w-full ${heights[idx]} rounded-t-xl flex items-center justify-center text-2xl`}
                  style={{ backgroundColor: `${colors[idx]}20`, border: `1px solid ${colors[idx]}40` }}
                >
                  {medals[idx]}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Current user position (if not in list) */}
      {currentUser && !userInList && (
        <Card glow="primary">
          <p className="text-xs font-gaming text-gaming-muted mb-2">Tu posición</p>
          <LeaderboardRow entry={currentUser} isCurrentUser index={0} />
        </Card>
      )}

      {/* Full list */}
      <div className="space-y-2">
        {isLoading ? (
          [...Array(10)].map((_, i) => <PlayerCardSkeleton key={i} />)
        ) : entries.length === 0 ? (
          <Card className="text-center py-8">
            <p className="text-3xl mb-2">🏆</p>
            <p className="text-gaming-muted font-body text-sm">El ranking está vacío</p>
          </Card>
        ) : (
          entries.map((entry, idx) => (
            <LeaderboardRow
              key={entry.id}
              entry={entry}
              isCurrentUser={entry.id === player?.id}
              index={idx}
            />
          ))
        )}
      </div>

      {/* Live indicator */}
      <div className="flex items-center justify-center gap-2 text-[10px] font-gaming text-gaming-muted">
        <span className="w-1.5 h-1.5 rounded-full bg-gaming-success animate-pulse" />
        Actualización en tiempo real
      </div>
    </div>
  );
}
