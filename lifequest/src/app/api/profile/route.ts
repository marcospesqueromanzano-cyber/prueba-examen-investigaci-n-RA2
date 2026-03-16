import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import type { ApiResponse, PlayerProfile } from "@/types";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 });

    const profile = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        achievements: { include: { achievement: true }, orderBy: { unlockedAt: "desc" } },
        quests: { where: { status: "COMPLETED" }, orderBy: { completedAt: "desc" }, take: 10 },
      },
    });

    if (!profile) return NextResponse.json<ApiResponse>({ success: false, error: "Profile not found" }, { status: 404 });

    return NextResponse.json<ApiResponse<PlayerProfile>>({ success: true, data: profile });
  } catch (error) {
    console.error("[GET /api/profile]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 });

    const body = await request.json() as Partial<{
      displayName: string;
      bio: string;
      avatarUrl: string;
      soundEnabled: boolean;
      profilePublic: boolean;
    }>;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(body.displayName !== undefined && { displayName: body.displayName }),
        ...(body.bio !== undefined && { bio: body.bio }),
        ...(body.avatarUrl !== undefined && { avatarUrl: body.avatarUrl }),
        ...(body.soundEnabled !== undefined && { soundEnabled: body.soundEnabled }),
        ...(body.profilePublic !== undefined && { profilePublic: body.profilePublic }),
      },
    });

    return NextResponse.json<ApiResponse>({ success: true, data: updated });
  } catch (error) {
    console.error("[PATCH /api/profile]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
