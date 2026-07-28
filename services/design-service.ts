import type { TypedSupabaseClient } from "@/lib/supabase/client";
import type { SavedDesignInsert, SavedDesignUpdate } from "@/types/database";
import { layoutSettingsToJson, savedDesignFromRow, type SavedDesign } from "@/types/design";
import type { CreateDesignInput, UpdateDesignInput } from "@/lib/validations/design";
import { createDefaultLayoutSettings } from "@/constants/design-defaults";
import { fail, ok, type ServiceResult } from "@/services/service-result";

const DESIGNS_TABLE = "saved_designs";
const FAVORITES_TABLE = "favorite_templates";

export async function listSavedDesigns(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<ServiceResult<SavedDesign[]>> {
  const { data, error } = await supabase
    .from(DESIGNS_TABLE)
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) return fail(error.message, error.code);
  const fallback = createDefaultLayoutSettings();
  return ok(data.map((row) => savedDesignFromRow(row, fallback)));
}

export async function getSavedDesign(
  supabase: TypedSupabaseClient,
  designId: string,
): Promise<ServiceResult<SavedDesign | null>> {
  const { data, error } = await supabase
    .from(DESIGNS_TABLE)
    .select("*")
    .eq("id", designId)
    .maybeSingle();

  if (error) return fail(error.message, error.code);
  if (!data) return ok(null);
  return ok(savedDesignFromRow(data, createDefaultLayoutSettings()));
}

export async function createSavedDesign(
  supabase: TypedSupabaseClient,
  userId: string,
  input: CreateDesignInput,
): Promise<ServiceResult<SavedDesign>> {
  const insert: SavedDesignInsert = {
    user_id: userId,
    name: input.name,
    template_id: input.templateId,
    brand_profile_id: input.brandProfileId ?? null,
    layout_settings: layoutSettingsToJson(input.layoutSettings),
    review_link: input.reviewLink ?? null,
  };

  const { data, error } = await supabase.from(DESIGNS_TABLE).insert(insert).select().single();
  if (error) return fail(error.message, error.code);
  return ok(savedDesignFromRow(data, input.layoutSettings));
}

export async function updateSavedDesign(
  supabase: TypedSupabaseClient,
  designId: string,
  input: UpdateDesignInput,
): Promise<ServiceResult<SavedDesign>> {
  const update: SavedDesignUpdate = {};
  if (input.name !== undefined) update.name = input.name;
  if (input.templateId !== undefined) update.template_id = input.templateId;
  if (input.brandProfileId !== undefined) update.brand_profile_id = input.brandProfileId;
  if (input.layoutSettings !== undefined) {
    update.layout_settings = layoutSettingsToJson(input.layoutSettings);
  }
  if (input.reviewLink !== undefined) update.review_link = input.reviewLink || null;

  const { data, error } = await supabase
    .from(DESIGNS_TABLE)
    .update(update)
    .eq("id", designId)
    .select()
    .single();

  if (error) return fail(error.message, error.code);
  return ok(savedDesignFromRow(data, input.layoutSettings ?? createDefaultLayoutSettings()));
}

/** PRD "Duplicate Design": clones a design's configuration under a new name, resetting its version. */
export async function duplicateSavedDesign(
  supabase: TypedSupabaseClient,
  designId: string,
  newName?: string,
): Promise<ServiceResult<SavedDesign>> {
  const source = await getSavedDesign(supabase, designId);
  if (source.error) return fail(source.error.message, source.error.code);
  if (!source.data) return fail("Design not found.", "not_found");

  const insert: SavedDesignInsert = {
    user_id: source.data.userId,
    name: newName?.trim() || `${source.data.name} (Copy)`,
    template_id: source.data.templateId,
    brand_profile_id: source.data.brandProfileId,
    layout_settings: layoutSettingsToJson(source.data.layoutSettings),
    review_link: source.data.reviewLink || null,
  };

  const { data, error } = await supabase.from(DESIGNS_TABLE).insert(insert).select().single();
  if (error) return fail(error.message, error.code);
  return ok(savedDesignFromRow(data, source.data.layoutSettings));
}

export async function deleteSavedDesign(
  supabase: TypedSupabaseClient,
  designId: string,
): Promise<ServiceResult<null>> {
  const { error } = await supabase.from(DESIGNS_TABLE).delete().eq("id", designId);
  if (error) return fail(error.message, error.code);
  return ok(null);
}

// ---------------------------------------------------------------------------
// Favorite templates
// ---------------------------------------------------------------------------

export async function listFavoriteTemplateIds(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<ServiceResult<string[]>> {
  const { data, error } = await supabase
    .from(FAVORITES_TABLE)
    .select("template_id")
    .eq("user_id", userId);

  if (error) return fail(error.message, error.code);
  return ok(data.map((row) => row.template_id));
}

export async function addFavoriteTemplate(
  supabase: TypedSupabaseClient,
  userId: string,
  templateId: string,
): Promise<ServiceResult<null>> {
  const { error } = await supabase
    .from(FAVORITES_TABLE)
    .upsert({ user_id: userId, template_id: templateId }, { onConflict: "user_id,template_id" });

  if (error) return fail(error.message, error.code);
  return ok(null);
}

export async function removeFavoriteTemplate(
  supabase: TypedSupabaseClient,
  userId: string,
  templateId: string,
): Promise<ServiceResult<null>> {
  const { error } = await supabase
    .from(FAVORITES_TABLE)
    .delete()
    .eq("user_id", userId)
    .eq("template_id", templateId);

  if (error) return fail(error.message, error.code);
  return ok(null);
}
