import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth/session";
import type { ApiResponse, LeaderboardEntry } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "100"), 100);

    const user = await getAuthUser();

    const topUsers = await prisma.user.findMany({
      where: { profilePublic: true },
      orderBy: { totalXP: "desc" },
      take: limit,
      select: {
        id: true, username: true, displayName: true, avatarUrl: true,
        totalXP: true, level: true, currentStreak: true,
      },
    });

    const entries: LeaderboardEntry[] = topUsers.map((u, idx) => ({ ...u, rank: idx + 1 }));

    let userEntry: LeaderboardEntry | null = null;
    if (user) {
      const userInList = entries.find((e) => e.id === user.id);
      if (!userInList) {
        const userData = await prisma.user.findUnique({ where: { id: user.id } });
        if (userData) {
          const userPosition = await prisma.user.count({
            where: { totalXP: { gt: userData.totalXP } },
          });
          userEntry = {
            id: userData.id, username: userData.username, displayName: userData.displayName,
            avatarUrl: userData.avatarUrl, totalXP: userData.totalXP,
            level: userData.level, currentStreak: userData.currentStreak,
            rank: userPosition + 1,
          };
        }
      }
    }

    return NextResponse.json<ApiResponse>({ success: true, data: { entries, currentUser: userEntry } });
  } catch (error) {
    console.error("[GET /api/leaderboard]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
