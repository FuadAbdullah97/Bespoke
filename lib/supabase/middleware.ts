import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";

export interface SessionUpdateResult {
  response: NextResponse;
  /** The authenticated user for this request, or `null` when signed out / Supabase isn't configured. */
  user: User | null;
}

/**
 * Refreshes the Supabase auth session cookie on every matched request and
 * returns the current user so the caller (middleware) can make routing
 * decisions. No-ops gracefully when Supabase is not configured.
 *
 * IMPORTANT (per @supabase/ssr guidance): always return the `supabaseResponse`
 * object produced here, and never add logic between `createServerClient` and
 * `getUser()` — doing so can cause hard-to-debug session desync bugs.
 */
export async function updateSession(request: NextRequest): Promise<SessionUpdateResult> {
  let supabaseResponse = NextResponse.next({ request });

  const env = getPublicSupabaseEnv();
  if (!env) {
    return { response: supabaseResponse, user: null };
  }

  const supabase = createServerClient<Database>(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        // Re-create the response from the mutated request so downstream
        // handlers see the refreshed cookies, then re-apply Set-Cookie headers.
        supabaseResponse = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          supabaseResponse.cookies.set(name, value, options);
        }
      },
    },
  });

  // Do not run any code between createServerClient and this call.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response: supabaseResponse, user };
}
