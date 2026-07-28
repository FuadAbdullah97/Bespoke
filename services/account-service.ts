import type { TypedSupabaseClient } from "@/lib/supabase/client";
import { fail, ok, type ServiceResult } from "@/services/service-result";

/**
 * MVP "Delete Account" (PRD Settings): Bespoke does not yet call Supabase's
 * admin API to remove the `auth.users` row itself (that requires a
 * service-role key, which must never run in the browser). Instead this
 * permanently deletes every row the user owns — brand profile, saved
 * designs, favorites, and download history — via RLS-scoped deletes, after
 * which the caller signs the user out. Re-authenticating afterwards starts
 * with a completely fresh, empty account.
 */
export async function deleteAllAccountData(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<ServiceResult<null>> {
  const deletions = await Promise.all([
    supabase.from("saved_designs").delete().eq("user_id", userId),
    supabase.from("favorite_templates").delete().eq("user_id", userId),
    supabase.from("download_history").delete().eq("user_id", userId),
  ]);

  for (const result of deletions) {
    if (result.error) return fail(result.error.message, result.error.code);
  }

  const { error: brandError } = await supabase.from("brand_profiles").delete().eq("id", userId);
  if (brandError) return fail(brandError.message, brandError.code);

  return ok(null);
}
