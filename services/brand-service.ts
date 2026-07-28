import type { TypedSupabaseClient } from "@/lib/supabase/client";
import type { BrandProfileUpdate } from "@/types/database";
import {
  brandProfileFromRow,
  emailPreferencesToJson,
  type BrandProfile,
  type EmailPreferences,
} from "@/types/brand";
import type { BrandProfilePatchValues } from "@/lib/validations/brand";
import { fail, ok, type ServiceResult } from "@/services/service-result";

const TABLE = "brand_profiles";

function toRowUpdate(patch: BrandProfilePatchValues): BrandProfileUpdate {
  const update: BrandProfileUpdate = {};

  if (patch.businessName !== undefined) update.business_name = patch.businessName;
  if (patch.logoUrl !== undefined) update.logo_url = patch.logoUrl;
  if (patch.colors) {
    update.primary_color = patch.colors.primary;
    update.secondary_color = patch.colors.secondary;
    update.accent_color = patch.colors.accent;
    update.neutral_color = patch.colors.neutral;
    update.text_color = patch.colors.text;
    update.qr_color = patch.colors.qr;
    update.border_color = patch.colors.border;
  }
  if (patch.typography !== undefined) update.typography = patch.typography;
  if (patch.website !== undefined) update.website = patch.website || null;
  if (patch.instagram !== undefined) update.instagram = patch.instagram || null;
  if (patch.phone !== undefined) update.phone = patch.phone || null;
  if (patch.address !== undefined) update.address = patch.address || null;
  if (patch.reviewLink !== undefined) update.review_link = patch.reviewLink || null;
  if (patch.preferredTemplateId !== undefined) {
    update.preferred_template_id = patch.preferredTemplateId;
  }

  return update;
}

/** Fetches the current user's brand profile. Returns `data: null` (no error) when it doesn't exist yet. */
export async function getBrandProfile(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<ServiceResult<BrandProfile | null>> {
  const { data, error } = await supabase.from(TABLE).select("*").eq("id", userId).maybeSingle();
  if (error) return fail(error.message, error.code);
  return ok(data ? brandProfileFromRow(data) : null);
}

/**
 * Ensures a brand profile row exists for the user, creating one with
 * defaults if it doesn't. The `on_auth_user_created` trigger normally
 * handles this at signup; this is a safe fallback for pre-existing users.
 */
export async function ensureBrandProfile(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<ServiceResult<BrandProfile>> {
  const existing = await getBrandProfile(supabase, userId);
  if (existing.error) return fail(existing.error.message, existing.error.code);
  if (existing.data) return ok(existing.data);

  const { data, error } = await supabase
    .from(TABLE)
    .upsert({ id: userId }, { onConflict: "id" })
    .select()
    .single();

  if (error) return fail(error.message, error.code);
  return ok(brandProfileFromRow(data));
}

export async function updateBrandProfile(
  supabase: TypedSupabaseClient,
  userId: string,
  patch: BrandProfilePatchValues,
): Promise<ServiceResult<BrandProfile>> {
  const rowUpdate = toRowUpdate(patch);
  const { data, error } = await supabase
    .from(TABLE)
    .update(rowUpdate)
    .eq("id", userId)
    .select()
    .single();

  if (error) return fail(error.message, error.code);
  return ok(brandProfileFromRow(data));
}

/** Settings page "Email Preferences" toggles — updated independently of the Brand Studio identity form. */
export async function updateEmailPreferences(
  supabase: TypedSupabaseClient,
  userId: string,
  preferences: EmailPreferences,
): Promise<ServiceResult<BrandProfile>> {
  const { data, error } = await supabase
    .from(TABLE)
    .update({ email_preferences: emailPreferencesToJson(preferences) })
    .eq("id", userId)
    .select()
    .single();

  if (error) return fail(error.message, error.code);
  return ok(brandProfileFromRow(data));
}

export async function clearBrandLogo(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<ServiceResult<BrandProfile>> {
  return updateBrandProfile(supabase, userId, { logoUrl: null });
}

export async function deleteBrandProfile(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<ServiceResult<null>> {
  const response = await supabase.from(TABLE).delete().eq("id", userId);
  if (response.error) return fail(response.error.message, response.error.code);
  return ok(null);
}
