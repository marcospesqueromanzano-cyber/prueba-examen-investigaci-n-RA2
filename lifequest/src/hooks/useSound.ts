"use client";

import { useCallback, useRef } from "react";
import { useGameStore } from "@/stores/gameStore";

type SoundName = "xp-gain" | "quest-complete" | "level-up" | "achievement" | "click" | "streak";

export function useSound() {
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  const play = useCallback(
    (name: SoundName) => {
      if (!soundEnabled) return;
      if (typeof window === "undefined") return;

      try {
        if (!audioRefs.current[name]) {
          audioRefs.current[name] = new Audio(`/sounds/${name}.mp3`);
          audioRefs.current[name].volume = 0.5;
        }
        const audio = audioRefs.current[name];
        audio.currentTime = 0;
        audio.play().catch(() => {
          // Browser may block autoplay — ignore
        });
      } catch {
        // Sound files may not exist in dev — ignore
      }
    },
    [soundEnabled]
  );

  return { play };
}
