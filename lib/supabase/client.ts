"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";

export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Creates a browser Supabase client. Throws only when actually invoked
 * without configuration — never at module-import time — so pages that
 * don't touch Supabase still build/render without credentials.
 */
export function createClient(): TypedSupabaseClient {
  const env = getPublicSupabaseEnv();
  if (!env) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return createBrowserClient<Database>(env.url, env.anonKey);
}
