/** Cookie used to remember where to send the user after `/auth/callback`. */
export const AUTH_NEXT_COOKIE = "bespoke_auth_next";

/**
 * Remember a safe in-app path for the email-confirmation / recovery callback.
 * Kept separate from `emailRedirectTo` so Supabase Redirect URLs can allowlist
 * the exact `/auth/callback` path (query strings are easy to misconfigure).
 */
export function rememberAuthNextPath(path: string): void {
  if (typeof document === "undefined") return;
  const safe =
    path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") ? path : "/dashboard";
  document.cookie = `${AUTH_NEXT_COOKIE}=${encodeURIComponent(safe)}; Path=/; Max-Age=3600; SameSite=Lax`;
}

export function readAuthNextPathFromCookieHeader(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${AUTH_NEXT_COOKIE}=([^;]*)`));
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}
