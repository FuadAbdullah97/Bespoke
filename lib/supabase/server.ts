import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import type { TypedSupabaseClient } from "@/lib/supabase/client";

/**
 * Creates a request-scoped Supabase client for Server Components, Server
 * Actions, and Route Handlers. Returns `null` when Supabase is not
 * configured so callers can degrade gracefully (e.g. treat the visitor as
 * signed out) instead of crashing the build or the request.
 */
export async function createClient(): Promise<TypedSupabaseClient | null> {
  const env = getPublicSupabaseEnv();
  if (!env) return null;

  const cookieStore = await cookies();

  return createServerClient<Database>(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // `set` is called from a Server Component during rendering, which is
          // not allowed. This is safe to ignore because `lib/supabase/middleware.ts`
          // refreshes the session on every request.
        }
      },
    },
  });
}
