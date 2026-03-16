import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authPaths = ["/auth/login", "/auth/register", "/"];
  const isAuthPath = authPaths.includes(pathname);

  // ── Desktop mode: verify JWT cookie ──────────────────────────────────────
  if (process.env.DESKTOP_MODE === "true") {
    const token = request.cookies.get("lq_session")?.value ?? null;

    if (!token && !isAuthPath) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/login";
      return NextResponse.redirect(url);
    }

    if (token && isAuthPath && pathname !== "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/game/dashboard";
      return NextResponse.redirect(url);
    }

    return NextResponse.next({ request });
  }

  // ── Web mode: Supabase session ────────────────────────────────────────────
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user && !isAuthPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  if (user && isAuthPath && pathname !== "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/game/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
