"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { XPBar } from "@/components/game/XPBar";
import { usePlayer } from "@/hooks/usePlayer";

const NAV_ITEMS = [
  { href: "/game/dashboard",     icon: "🏠", label: "Panel" },
  { href: "/game/quests",        icon: "⚔️", label: "Misiones" },
  { href: "/game/profile",       icon: "👤", label: "Perfil" },
  { href: "/game/leaderboard",   icon: "🏆", label: "Ranking" },
  { href: "/game/achievements",  icon: "🎖️", label: "Logros" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { player, levelInfo, rankInfo } = usePlayer();

  return (
    <aside className="hidden md:flex flex-col w-56 bg-gaming-surface border-r border-gaming-border h-screen sticky top-0 py-6 px-3 flex-shrink-0">
      {/* Logo */}
      <div className="px-3 mb-8">
        <h1 className="font-gaming text-xl font-black text-gaming-primary" style={{ textShadow: "0 0 15px rgba(0,240,255,0.5)" }}>
          LIFE<span className="text-gaming-secondary">QUEST</span>
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                  isActive
                    ? "bg-gaming-primary/10 border border-gaming-primary/30 text-gaming-primary"
                    : "text-gaming-muted hover:text-gaming-text hover:bg-gaming-card"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className={`text-sm font-gaming font-semibold ${isActive ? "" : ""}`}>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-gaming-primary"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Player mini card */}
      {player && levelInfo && rankInfo && (
        <div className="mt-6 px-3 pt-4 border-t border-gaming-border">
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-8 h-8 rounded-full bg-gaming-card border flex items-center justify-center text-sm"
              style={{ borderColor: rankInfo.color }}
            >
              {player.avatarUrl ?? player.displayName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-body font-semibold text-gaming-text truncate">{player.displayName}</p>
              <p className="text-[10px] font-gaming" style={{ color: rankInfo.color }}>{rankInfo.title}</p>
            </div>
          </div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-gaming-muted font-gaming">Nivel {levelInfo.level}</span>
          </div>
          <XPBar levelInfo={levelInfo} compact />
        </div>
      )}
    </aside>
  );
}
