import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Personalization surfaces that require an authenticated session (PRD "Phase
 * 4 — Authentication": "Protected routes"). `/generator` and everything else
 * stays public — the free workflow must never be interrupted by auth.
 */
const PROTECTED_PATHS = ["/brand-studio", "/designs", "/settings", "/dashboard"];

/** Signed-in users don't need to see these again; send them to their dashboard instead. */
const SIGNED_IN_REDIRECT_PATHS = ["/login", "/signup"];

function matchesPath(pathname: string, paths: string[]): boolean {
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const { pathname, search } = request.nextUrl;

  if (!user && matchesPath(pathname, PROTECTED_PATHS)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("returnUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (user && matchesPath(pathname, SIGNED_IN_REDIRECT_PATHS)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - common static asset extensions
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
