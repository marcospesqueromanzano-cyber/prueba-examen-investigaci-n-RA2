"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { href: "/game/dashboard",    icon: "🏠", label: "Panel" },
  { href: "/game/quests",       icon: "⚔️", label: "Misiones" },
  { href: "/game/quests/new",   icon: "➕", label: "Nueva", isCenter: true },
  { href: "/game/leaderboard",  icon: "🏆", label: "Ranking" },
  { href: "/game/profile",      icon: "👤", label: "Perfil" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-gaming-surface border-t border-gaming-border">
      <div className="flex items-center justify-around px-2 py-2 pb-safe">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/game/quests/new" && pathname.startsWith(item.href + "/"));

          if (item.isCenter) {
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="w-14 h-14 -mt-6 rounded-full bg-gaming-primary flex items-center justify-center text-gaming-bg text-2xl font-bold"
                  style={{ boxShadow: "0 0 20px rgba(0,240,255,0.4)" }}
                >
                  {item.icon}
                </motion.div>
              </Link>
            );
          }

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileTap={{ scale: 0.85 }}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
                  isActive ? "text-gaming-primary" : "text-gaming-muted"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[10px] font-gaming">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="mobile-indicator"
                    className="w-1 h-1 rounded-full bg-gaming-primary"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
