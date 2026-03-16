import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth/local";
import type { ApiResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json() as { email: string; password: string };

    if (!email || !password) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Completa todos los campos" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Email o contraseña incorrectos" }, { status: 401 });
    }

    // ── Local auth (desktop mode) ────────────────────────────────────────────
    // If the user was registered locally they have a passwordHash stored in the DB
    if (user.passwordHash) {
      const bcrypt = await import("bcryptjs");
      const valid = await bcrypt.compare(password, user.passwordHash);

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
    }

    // ── Supabase auth (web mode) ─────────────────────────────────────────────
    // User was registered via Supabase — authenticate through Supabase and issue
    // a local session cookie so the rest of the app can use getAuthUser()
    try {
      const { createClient } = await import("@/lib/supabase/server");
      const supabase = await createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });

      if (authError || !data.user) {
        return NextResponse.json<ApiResponse>({ success: false, error: "Email o contraseña incorrectos" }, { status: 401 });
      }

      // Issue a local JWT so getAuthUser() works uniformly
      const token = await signToken({ userId: data.user.id, email: data.user.email ?? email });
      const cookieStore = await cookies();
      cookieStore.set("lq_session", token, {
        httpOnly: true,
        sameSite: "strict",
        maxAge:   60 * 60 * 24 * 30,
        path:     "/",
      });

      return NextResponse.json<ApiResponse>({ success: true });
    } catch {
      return NextResponse.json<ApiResponse>({ success: false, error: "Email o contraseña incorrectos" }, { status: 401 });
    }
  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return NextResponse.json<ApiResponse>({ success: false, error: "Error interno del servidor" }, { status: 500 });
  }
}
