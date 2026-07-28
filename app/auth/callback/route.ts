import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";

import { AUTH_NEXT_COOKIE, readAuthNextPathFromCookieHeader } from "@/lib/auth/auth-next";
import type { Database } from "@/types/database";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";

/**
 * Exchanges a Supabase auth code (or email OTP token hash) for a session cookie.
 * Signup confirmation and password-recovery links route here so the session is
 * available to middleware and server components after redirect.
 *
 * Cookies must be written onto the redirect `NextResponse` itself. Setting them
 * only via `cookies()` from `next/headers` and then returning a separate
 * `NextResponse.redirect()` drops the session — the browser never receives
 * `Set-Cookie`, so `/dashboard` looks unauthenticated and “confirmation did nothing.”
 */
function sanitizeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return "/dashboard";
  }
  return next;
}

function getRedirectOrigin(request: NextRequest): string {
  const { origin } = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";
  if (!isLocalEnv && forwardedHost) {
    return `https://${forwardedHost}`;
  }
  return origin;
}

function clearAuthNextCookie(response: NextResponse) {
  response.cookies.set(AUTH_NEXT_COOKIE, "", { path: "/", maxAge: 0 });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const nextFromQuery = searchParams.get("next");
  const nextFromCookie = readAuthNextPathFromCookieHeader(request.headers.get("cookie"));
  const safeNext = sanitizeNext(nextFromQuery ?? nextFromCookie);
  const redirectOrigin = getRedirectOrigin(request);

  const successUrl = `${redirectOrigin}${safeNext}`;
  const failureUrl = new URL("/login", redirectOrigin);
  failureUrl.searchParams.set("error", "auth_callback_failed");

  const env = getPublicSupabaseEnv();
  if (!env || (!code && !(tokenHash && type))) {
    const failed = NextResponse.redirect(failureUrl);
    clearAuthNextCookie(failed);
    return failed;
  }

  let response = NextResponse.redirect(successUrl);

  const supabase = createServerClient<Database>(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.redirect(successUrl);
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        clearAuthNextCookie(response);
      },
    },
  });

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      clearAuthNextCookie(response);
      return response;
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      clearAuthNextCookie(response);
      return response;
    }
  }

  const failed = NextResponse.redirect(failureUrl);
  clearAuthNextCookie(failed);
  return failed;
}
