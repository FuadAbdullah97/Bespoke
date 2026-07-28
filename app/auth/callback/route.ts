import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Exchanges a Supabase PKCE `code` for a session cookie. Every email link
 * Bespoke sends (signup confirmation, password recovery) routes through
 * here first via `?next=` so the resulting session is available to both
 * server components and middleware immediately after redirect.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";
  const safeNext = (next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) ? next : "/dashboard";

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${safeNext}`);
      }
    }
  }

  const failureUrl = new URL("/login", origin);
  failureUrl.searchParams.set("error", "auth_callback_failed");
  return NextResponse.redirect(failureUrl);
}
