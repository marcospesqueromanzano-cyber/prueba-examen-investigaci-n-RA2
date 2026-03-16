"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/stores/gameStore";
import { useSound } from "@/hooks/useSound";
import { getRankTitle } from "@/lib/game-engine/rank-titles";

export function LevelUpModal() {
  const { showLevelUpModal, levelUpData, closeLevelUpModal } = useGameStore();
  const { play } = useSound();

  useEffect(() => {
    if (showLevelUpModal) {
      play("level-up");
    }
  }, [showLevelUpModal, play]);

  return (
    <AnimatePresence>
      {showLevelUpModal && levelUpData && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={closeLevelUpModal}
          />

          {/* Modal */}
          <motion.div
            className="relative z-10 text-center max-w-sm w-full"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            {/* Particle burst - CSS rings */}
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-full border-2 border-gaming-primary/30 pointer-events-none"
                initial={{ scale: 0.5, opacity: 1 }}
                animate={{ scale: 3 + i * 0.5, opacity: 0 }}
                transition={{ duration: 1.5, delay: i * 0.1, ease: "easeOut" }}
              />
            ))}

            <div
              className="bg-gaming-card border-2 rounded-2xl p-8 relative overflow-hidden"
              style={{ borderColor: levelUpData.titleColor, boxShadow: `0 0 60px ${levelUpData.titleColor}40` }}
            >
              {/* Background glow */}
              <div
                className="absolute inset-0 opacity-5 pointer-events-none"
                style={{ background: `radial-gradient(circle at center, ${levelUpData.titleColor}, transparent 70%)` }}
              />

              <motion.div
                className="text-6xl mb-2"
                animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                ⚡
              </motion.div>

              <p className="text-gaming-muted text-sm font-body uppercase tracking-widest mb-2">
                ¡NIVEL ALCANZADO!
              </p>

              <motion.div
                className="text-8xl font-gaming font-black my-4"
                style={{ color: levelUpData.titleColor, textShadow: `0 0 30px ${levelUpData.titleColor}` }}
                initial={{ scale: 0.3 }}
                animate={{ scale: [0.3, 1.2, 1] }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                {levelUpData.newLevel}
              </motion.div>

              <motion.p
                className="text-xl font-gaming font-bold mb-6"
                style={{ color: levelUpData.titleColor }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                {levelUpData.newTitle}
              </motion.p>

              <motion.button
                onClick={closeLevelUpModal}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full py-3 px-6 font-gaming font-bold text-sm rounded-xl border-2 text-gaming-bg transition-all"
                style={{ backgroundColor: levelUpData.titleColor, borderColor: levelUpData.titleColor }}
              >
                ¡Seguir Avanzando! →
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
