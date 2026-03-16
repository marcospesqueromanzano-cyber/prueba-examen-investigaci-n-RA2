import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth/local";
import type { ApiResponse } from "@/types";

// Desktop-only route: email + password login via local JWT
export async function POST(request: NextRequest) {
  if (process.env.DESKTOP_MODE !== "true") {
    return NextResponse.json<ApiResponse>({ success: false, error: "Not available in web mode" }, { status: 404 });
  }

  try {
    const { email, password } = await request.json() as { email: string; password: string };
    if (!email || !password) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Missing credentials" }, { status: 400 });
    }

    const bcrypt = await import("bcryptjs");
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !("passwordHash" in user)) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Email o contraseña incorrectos" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, (user as unknown as { passwordHash: string }).passwordHash ?? "");
    if (!valid) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Email o contraseña incorrectos" }, { status: 401 });
    }

    const token = await signToken({ userId: user.id, email: user.email });

    const cookieStore = await cookies();
    cookieStore.set("lq_session", token, {
      httpOnly: true,
      sameSite: "strict",
      maxAge:   60 * 60 * 24 * 30,
      path:     "/",
    });

    return NextResponse.json<ApiResponse>({ success: true });
  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
