import type { TypedSupabaseClient } from "@/lib/supabase/client";
import { getFileExtension, validateLogoFile } from "@/lib/validations/logo";
import { slugify } from "@/utils/export";
import { fail, ok, type ServiceResult } from "@/services/service-result";

export const LOGOS_BUCKET = "logos";

export interface UploadedLogo {
  path: string;
  publicUrl: string;
}

function buildLogoStoragePath(userId: string, filename: string): string {
  const extension = getFileExtension(filename) || ".png";
  const baseName = slugify(filename.slice(0, filename.length - extension.length)) || "logo";
  const unique =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${userId}/${baseName}-${unique}${extension}`;
}

/**
 * Uploads a logo to the `logos` bucket under the owner's folder
 * (`logos/<userId>/...`), matching the storage RLS policies in
 * `supabase/schema.sql`. Validates type/size before ever touching the network.
 */
export async function uploadLogo(
  supabase: TypedSupabaseClient,
  userId: string,
  file: File,
): Promise<ServiceResult<UploadedLogo>> {
  const validation = validateLogoFile(file);
  if (!validation.valid) {
    return fail(validation.errorMessage ?? "Invalid logo file.", "invalid_file");
  }

  const path = buildLogoStoragePath(userId, file.name);

  const { error: uploadError } = await supabase.storage.from(LOGOS_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });

  if (uploadError) return fail(uploadError.message, "upload_failed");

  const { data } = supabase.storage.from(LOGOS_BUCKET).getPublicUrl(path);
  return ok({ path, publicUrl: data.publicUrl });
}

export function getLogoPublicUrl(supabase: TypedSupabaseClient, path: string): string {
  const { data } = supabase.storage.from(LOGOS_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** Extracts the storage path from a previously issued public logo URL, or null if it doesn't match this bucket. */
export function logoPathFromPublicUrl(publicUrl: string): string | null {
  const marker = `/object/public/${LOGOS_BUCKET}/`;
  const index = publicUrl.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(publicUrl.slice(index + marker.length));
}

export async function deleteLogo(
  supabase: TypedSupabaseClient,
  path: string,
): Promise<ServiceResult<null>> {
  const { error } = await supabase.storage.from(LOGOS_BUCKET).remove([path]);
  if (error) return fail(error.message, "delete_failed");
  return ok(null);
}

/** Uploads a replacement logo and deletes the previous one on success. Keeps storage usage minimal per PRD "Storage Philosophy". */
export async function replaceLogo(
  supabase: TypedSupabaseClient,
  userId: string,
  file: File,
  previousPath: string | null,
): Promise<ServiceResult<UploadedLogo>> {
  const result = await uploadLogo(supabase, userId, file);
  if (result.error) return result;

  if (previousPath) {
    await deleteLogo(supabase, previousPath);
  }

  return result;
}
