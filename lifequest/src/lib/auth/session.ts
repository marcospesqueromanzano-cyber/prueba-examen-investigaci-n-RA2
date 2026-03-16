/**
 * Unified session helper.
 * Desktop mode  → local JWT cookie (no Supabase)
 * Web mode      → Supabase auth
 */

export interface AuthUser {
  id:    string;
  email: string;
}

export async function getAuthUser(): Promise<AuthUser | null> {
  if (process.env.DESKTOP_MODE === "true") {
    const { getSessionUser } = await import("./local");
    const session = await getSessionUser();
    if (!session) return null;
    return { id: session.userId, email: session.email };
  }

  // Web mode — use Supabase
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return { id: user.id, email: user.email ?? "" };
}
