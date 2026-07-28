import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { AuthUser } from "@/types/auth";

function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email ?? null,
    createdAt: user.created_at,
    lastSignInAt: user.last_sign_in_at ?? null,
  };
}

/** Server-side session read for Server Components / Route Handlers. Never throws — returns `null` when signed out. */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? toAuthUser(user) : null;
}

/**
 * Defense-in-depth for pages already covered by `middleware.ts`'s protected
 * route list. Redirects to `/login` with a `returnUrl` if, for any reason,
 * an unauthenticated request reaches the page component.
 */
export async function requireUser(returnPath: string): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?returnUrl=${encodeURIComponent(returnPath)}`);
  }
  return user;
}
