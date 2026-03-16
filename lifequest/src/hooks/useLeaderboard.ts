"use client";

import useSWR from "swr";
import type { LeaderboardEntry } from "@/types";

const fetcher = (url: string) =>
  fetch(url).then((r) => r.json()).then((j) => j.data);

interface LeaderboardData {
  entries: LeaderboardEntry[];
  currentUser: LeaderboardEntry | null;
  type: string;
}

export function useLeaderboard(type: "all-time" | "weekly" = "all-time") {
  const { data, error, isLoading } = useSWR<LeaderboardData>(
    `/api/leaderboard?type=${type}`,
    fetcher,
    { refreshInterval: 15_000 }
  );

  return {
    entries:     data?.entries ?? [],
    currentUser: data?.currentUser ?? null,
    isLoading,
    isError:     !!error,
  };
}
