"use client";

import { motion } from "framer-motion";

const AVATARS = [
  "⚔️", "🛡️", "🧙", "🏹", "🐉", "💎",
  "🦁", "🦊", "🐺", "🦅", "🔥", "⚡",
  "🌙", "☀️", "🗡️", "👑",
];

interface AvatarSelectorProps {
  selected: string;
  onSelect: (emoji: string) => void;
}

export function AvatarSelector({ selected, onSelect }: AvatarSelectorProps) {
  return (
    <div className="grid grid-cols-8 gap-2">
      {AVATARS.map((emoji) => (
        <motion.button
          key={emoji}
          type="button"
          onClick={() => onSelect(emoji)}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          className={`w-10 h-10 text-2xl rounded-xl flex items-center justify-center transition-all ${
            selected === emoji
              ? "bg-gaming-primary/20 border-2 border-gaming-primary"
              : "bg-gaming-surface border border-gaming-border hover:border-gaming-primary/40"
          }`}
        >
          {emoji}
        </motion.button>
      ))}
    </div>
  );
}
