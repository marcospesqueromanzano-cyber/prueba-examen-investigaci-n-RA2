import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ApiResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const { email, password, username, displayName, avatarUrl } = await request.json() as {
      email: string;
      password: string;
      username: string;
      displayName: string;
      avatarUrl?: string;
    };

    if (!email || !password || !username || !displayName) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    if (username.length < 3 || username.length > 20) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Username must be 3-20 characters" }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existingUser) {
      const field = existingUser.email === email ? "email" : "username";
      return NextResponse.json<ApiResponse>({ success: false, error: `This ${field} is already taken` }, { status: 409 });
    }

    const isDesktop = process.env.DESKTOP_MODE === "true";

    if (isDesktop) {
      // Desktop mode: hash password locally, store in DB, auto-login
      const bcrypt = await import("bcryptjs");
      const { signToken } = await import("@/lib/auth/local");
      const { cookies } = await import("next/headers");

      const passwordHash = await bcrypt.hash(password, 12);
      const userId = crypto.randomUUID();

      // passwordHash is defined in schema.prisma — requires `prisma generate` to be in types
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (prisma.user.create as any)({
        data: {
          id:           userId,
          email,
          username:     username.toLowerCase(),
          displayName,
          avatarUrl:    avatarUrl ?? null,
          passwordHash,
        },
      });

      const token = await signToken({ userId, email });
      const cookieStore = await cookies();
      cookieStore.set("lq_session", token, {
        httpOnly: true,
        sameSite: "strict",
        maxAge:   60 * 60 * 24 * 30,
        path:     "/",
      });

      return NextResponse.json<ApiResponse>({ success: true, data: { userId } }, { status: 201 });
    }

    // Web mode: use Supabase
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username, displayName } },
    });

    if (authError || !authData.user) {
      return NextResponse.json<ApiResponse>({ success: false, error: authError?.message ?? "Registration failed" }, { status: 400 });
    }

    await prisma.user.create({
      data: {
        id:          authData.user.id,
        email,
        username:    username.toLowerCase(),
        displayName,
        avatarUrl:   avatarUrl ?? null,
      },
    });

    return NextResponse.json<ApiResponse>({ success: true, data: { userId: authData.user.id } }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/auth/register]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
