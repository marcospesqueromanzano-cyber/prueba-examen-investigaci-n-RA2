/**
 * Unified session helper.
 *
 * Priority:
 *  1. Local JWT cookie (lq_session) — set by /api/auth/login for both desktop
 *     and web logins (web logins also issue a local JWT after Supabase validates)
 *  2. Supabase session — fallback for web mode when no lq_session cookie exists
 */

export interface AuthUser {
  id:    string;
  email: string;
}

export async function getAuthUser(): Promise<AuthUser | null> {
  // Always try the local JWT cookie first — it is issued on every successful login
  const { getSessionUser } = await import("./local");
  const session = await getSessionUser();
  if (session) {
    return { id: session.userId, email: session.email };
  }

  // No local JWT — fall back to Supabase session (web-only, no-op if not configured)
  if (process.env.DESKTOP_MODE !== "true") {
    try {
      const { createClient } = await import("@/lib/supabase/server");
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) return { id: user.id, email: user.email ?? "" };
    } catch {
      // Supabase not configured — ignore
    }
  }

  return null;
}
