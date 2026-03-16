import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { clampXP } from "@/lib/game-engine/xp-calculator";
import type { CreateQuestInput, ApiResponse } from "@/types";
import type { Quest } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? "ACTIVE";

    const quests = await prisma.quest.findMany({
      where: { userId: user.id, status: status as Quest["status"] },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json<ApiResponse<Quest[]>>({ success: true, data: quests });
  } catch (error) {
    console.error("[GET /api/quests]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 });

    const body: CreateQuestInput = await request.json();
    const { title, description, category, difficulty, xpReward, isRecurring, recurringType, dueDate } = body;

    if (!title || !category || !difficulty) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const clampedXP = clampXP(xpReward, difficulty);

    const quest = await prisma.quest.create({
      data: {
        userId:       user.id,
        title:        title.trim(),
        description:  description?.trim(),
        category,
        difficulty,
        xpReward:     clampedXP,
        isRecurring:  isRecurring ?? false,
        recurringType: isRecurring ? recurringType : null,
        dueDate:      dueDate ? new Date(dueDate) : null,
      },
    });

    return NextResponse.json<ApiResponse<Quest>>({ success: true, data: quest }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/quests]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
