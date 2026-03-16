import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authPaths = ["/auth/login", "/auth/register", "/"];
  const isAuthPath = authPaths.includes(pathname);

  // Check for local JWT cookie first (issued on every login — desktop and web)
  const hasJwtSession = !!request.cookies.get("lq_session")?.value;

  if (hasJwtSession) {
    // Already authenticated — redirect away from auth pages
    if (isAuthPath && pathname !== "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/game/dashboard";
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  // No JWT cookie — if desktop mode, redirect to login immediately
  if (process.env.DESKTOP_MODE === "true") {
    if (!isAuthPath) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  // Web mode with no JWT — check Supabase session
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl  = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If Supabase isn't configured, treat as unauthenticated
  if (!supabaseUrl || !supabaseKey) {
    if (!isAuthPath) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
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
  });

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
