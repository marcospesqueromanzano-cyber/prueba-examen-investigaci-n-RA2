/**
 * Local JWT auth for desktop (DESKTOP_MODE=true).
 * No Supabase required — passwords hashed with bcryptjs, sessions in cookies.
 */

import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "lifequest-dev-secret-change-in-production"
);

export interface SessionPayload {
  userId: string;
  email:  string;
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("lq_session")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function isDesktopMode(): boolean {
  return process.env.DESKTOP_MODE === "true";
}
