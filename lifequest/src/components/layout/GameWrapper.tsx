"use client";

import { LevelUpModal } from "@/components/game/LevelUpModal";
import { AchievementPopup } from "@/components/game/AchievementPopup";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { MobileNav } from "./MobileNav";

interface GameWrapperProps {
  children: React.ReactNode;
}

export function GameWrapper({ children }: GameWrapperProps) {
  return (
    <div className="min-h-screen bg-gaming-bg flex">
      {/* Subtle background texture */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, white 2%, transparent 0%), radial-gradient(circle at 75px 75px, white 2%, transparent 0%)`,
          backgroundSize: "100px 100px",
        }}
      />

      {/* Sidebar (desktop) */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-auto">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <MobileNav />

      {/* Game overlays */}
      <LevelUpModal />
      <AchievementPopup />
    </div>
  );
}
