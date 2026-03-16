"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { XPBar } from "@/components/game/XPBar";
import { DailyStreakCounter } from "@/components/game/DailyStreakCounter";
import { usePlayer } from "@/hooks/usePlayer";
import { useGameStore } from "@/stores/gameStore";
import { useRouter } from "next/navigation";

declare global { interface Window { desktop?: { isDesktop: boolean } } }

export function TopBar() {
  const { player, levelInfo, rankInfo } = usePlayer();
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    if (typeof window !== "undefined" && window.desktop?.isDesktop) {
      await fetch("/api/auth/logout", { method: "POST" });
    } else {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/auth/login");
  };

  return (
    <header className="sticky top-0 z-20 bg-gaming-surface/90 backdrop-blur border-b border-gaming-border px-4 py-3 flex items-center gap-4">
      {/* Mobile logo */}
      <Link href="/game/dashboard" className="md:hidden">
        <span className="font-gaming text-lg font-black text-gaming-primary">LQ</span>
      </Link>

      {/* XP Bar (desktop) */}
      <div className="hidden md:flex flex-1 max-w-sm">
        {levelInfo && (
          <XPBar levelInfo={levelInfo} />
        )}
      </div>

      {/* Spacer for mobile */}
      <div className="flex-1 md:hidden" />

      {/* Streak */}
      {player && (
        <DailyStreakCounter streak={player.currentStreak} compact />
      )}

      {/* Level badge (mobile) */}
      {player && rankInfo && (
        <div className="flex items-center gap-1.5 md:hidden">
          <div
            className="w-7 h-7 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: rankInfo.color }}
          >
            <span className="text-[10px] font-gaming font-black" style={{ color: rankInfo.color }}>
              {player.level}
            </span>
          </div>
        </div>
      )}

      {/* Settings / Profile menu */}
      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-9 h-9 rounded-full bg-gaming-card border border-gaming-border flex items-center justify-center text-gaming-muted hover:text-gaming-text hover:border-gaming-primary/40 transition-all"
        >
          {player?.avatarUrl ? (
            <img src={player.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            <span className="text-sm">⚙️</span>
          )}
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="absolute right-0 top-full mt-2 w-48 bg-gaming-card border border-gaming-border rounded-xl overflow-hidden z-50"
            >
              <Link href="/game/profile" onClick={() => setMenuOpen(false)}>
                <div className="px-4 py-3 text-sm font-body text-gaming-text hover:bg-gaming-surface transition-colors flex items-center gap-2">
                  <span>👤</span> Mi Perfil
                </div>
              </Link>
              <button
                onClick={() => { setSoundEnabled(!soundEnabled); setMenuOpen(false); }}
                className="w-full px-4 py-3 text-sm font-body text-gaming-text hover:bg-gaming-surface transition-colors flex items-center gap-2 text-left"
              >
                <span>{soundEnabled ? "🔊" : "🔇"}</span>
                Sonido {soundEnabled ? "ON" : "OFF"}
              </button>
              <hr className="border-gaming-border" />
              <button
                onClick={handleLogout}
                className="w-full px-4 py-3 text-sm font-body text-gaming-danger hover:bg-gaming-surface transition-colors flex items-center gap-2 text-left"
              >
                <span>🚪</span> Cerrar sesión
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {menuOpen && (
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
        )}
      </div>
    </header>
  );
}
