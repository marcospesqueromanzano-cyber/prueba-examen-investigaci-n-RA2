"use client";

import useSWR from "swr";
import type { PlayerProfile } from "@/types";
import { getLevelFromTotalXP } from "@/lib/game-engine/level-system";
import { getRankTitle } from "@/lib/game-engine/rank-titles";

const fetcher = (url: string) =>
  fetch(url).then((res) => res.json()).then((json) => json.data);

export function usePlayer() {
  const { data, error, isLoading, mutate } = useSWR<PlayerProfile>(
    "/api/profile",
    fetcher,
    { refreshInterval: 30_000 }
  );

  const levelInfo = data ? getLevelFromTotalXP(data.totalXP) : null;
  const rankInfo  = data ? getRankTitle(data.level) : null;

  return {
    player:    data ?? null,
    levelInfo,
    rankInfo,
    isLoading,
    isError:   !!error,
    mutate,
  };
}
