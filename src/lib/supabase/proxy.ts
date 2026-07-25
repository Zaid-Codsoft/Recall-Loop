import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/types/database";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/env";

const PUBLIC_PATHS = ["/login", "/sign-up", "/contact"];

let warnedAboutMissingConfig = false;

/**
 * Refreshes the Supabase auth session on every request and redirects
 * unauthenticated users away from protected routes. Invoked from the
 * root `proxy.ts` (Next.js 16's renamed `middleware.ts`).
 *
 * Fails open (skips auth entirely) when Supabase env vars aren't set yet, so
 * a freshly cloned repo can still render pages while it's being configured
 * instead of 500-ing on every request. Dashboard pages still redirect to
 * `/login` on their own once Supabase is connected.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  if (!isSupabaseConfigured()) {
    if (!warnedAboutMissingConfig) {
      console.warn(
        "[RecallLoop] Supabase env vars are not set - skipping auth. Copy .env.example to .env.local to enable it."
      );
      warnedAboutMissingConfig = true;
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPublicPath = PUBLIC_PATHS.some((path) => request.nextUrl.pathname.startsWith(path));
  const isRootPath = request.nextUrl.pathname === "/";

  if (!user && !isPublicPath && !isRootPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
