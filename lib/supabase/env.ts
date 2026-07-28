/**
 * Centralized, graceful access to Supabase environment variables.
 *
 * The app must be able to `next build` even when Supabase credentials are
 * absent (e.g. CI type-checking, preview builds without secrets). Every
 * accessor here returns `null` instead of throwing when a variable is
 * missing; callers decide how to degrade (skip auth, disable a feature,
 * show a setup message, etc). Production login/signup must never fall back
 * to a mock/bypassed auth flow.
 */

export interface PublicSupabaseEnv {
  url: string;
  anonKey: string;
}

let warnedMissingPublicEnv = false;

export function getPublicSupabaseEnv(): PublicSupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    if (!warnedMissingPublicEnv && process.env.NODE_ENV !== "test") {
      warnedMissingPublicEnv = true;
      console.warn(
        "[supabase] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set. " +
          "Supabase-backed features (auth, brand profiles, saved designs) are disabled until they are configured.",
      );
    }
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getPublicSupabaseEnv() !== null;
}

let warnedMissingServiceRole = false;

/** Service-role key. Must only ever be read on the server — never bundle this into client code. */
export function getSupabaseServiceRoleKey(): string | null {
  if (typeof window !== "undefined") {
    throw new Error("getSupabaseServiceRoleKey() must never be called in the browser.");
  }

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    if (!warnedMissingServiceRole && process.env.NODE_ENV !== "test") {
      warnedMissingServiceRole = true;
      console.warn(
        "[supabase] SUPABASE_SERVICE_ROLE_KEY is not set. Admin-only operations are disabled.",
      );
    }
    return null;
  }
  return key;
}
