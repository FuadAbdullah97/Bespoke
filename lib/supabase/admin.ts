import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getPublicSupabaseEnv, getSupabaseServiceRoleKey } from "@/lib/supabase/env";
import type { TypedSupabaseClient } from "@/lib/supabase/client";

/**
 * SERVER ONLY. This client authenticates with the Supabase service role key
 * and bypasses Row Level Security entirely.
 *
 * - Never import this module from a Client Component or any code that ends
 *   up in the browser bundle.
 * - Never return its query results directly to a client without re-checking
 *   authorization yourself.
 * - Reserve it for privileged operations that cannot be scoped to the
 *   current user's session (e.g. the new-user backfill job, admin tooling,
 *   webhook handlers).
 */
export function createAdminClient(): TypedSupabaseClient | null {
  if (typeof window !== "undefined") {
    throw new Error("createAdminClient() must never be called in the browser.");
  }

  const env = getPublicSupabaseEnv();
  const serviceRoleKey = getSupabaseServiceRoleKey();
  if (!env || !serviceRoleKey) return null;

  return createSupabaseClient<Database>(env.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
