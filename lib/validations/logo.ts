import { z } from "zod";

/**
 * File type/size validation for logo uploads (PRD "File Security"): reject
 * executable files, unsupported formats, and oversized uploads before they
 * ever reach storage.
 */

export const MAX_LOGO_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB, matches storage bucket limit

export const ALLOWED_LOGO_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
] as const;

export type AllowedLogoMimeType = (typeof ALLOWED_LOGO_MIME_TYPES)[number];

export const ALLOWED_LOGO_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".svg"] as const;

export const MIN_LOGO_DIMENSION_PX = 64;
export const MAX_LOGO_DIMENSION_PX = 4096;

export interface LogoValidationResult {
  valid: boolean;
  errorMessage: string | null;
}

export interface LogoFileLike {
  name: string;
  size: number;
  type: string;
}

function ok(): LogoValidationResult {
  return { valid: true, errorMessage: null };
}

function fail(errorMessage: string): LogoValidationResult {
  return { valid: false, errorMessage };
}

export function isAllowedLogoMimeType(mimeType: string): mimeType is AllowedLogoMimeType {
  return (ALLOWED_LOGO_MIME_TYPES as readonly string[]).includes(mimeType);
}

export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  return lastDot === -1 ? "" : filename.slice(lastDot).toLowerCase();
}

/** Validates MIME type and (defense-in-depth) file extension agree with the allow-list. */
export function validateLogoFileType(file: LogoFileLike): LogoValidationResult {
  if (!isAllowedLogoMimeType(file.type)) {
    return fail("Logo must be a PNG, JPG, WEBP, or SVG file.");
  }
  const extension = getFileExtension(file.name);
  if (!(ALLOWED_LOGO_EXTENSIONS as readonly string[]).includes(extension)) {
    return fail("Unsupported file extension. Use .png, .jpg, .jpeg, .webp, or .svg.");
  }
  return ok();
}

export function validateLogoFileSize(file: Pick<LogoFileLike, "size">): LogoValidationResult {
  if (file.size <= 0) {
    return fail("The selected file is empty.");
  }
  if (file.size > MAX_LOGO_FILE_SIZE_BYTES) {
    const maxMb = (MAX_LOGO_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0);
    return fail(`Logo must be smaller than ${maxMb}MB.`);
  }
  return ok();
}

export function validateLogoDimensions(width: number, height: number): LogoValidationResult {
  if (width < MIN_LOGO_DIMENSION_PX || height < MIN_LOGO_DIMENSION_PX) {
    return fail(`Logo must be at least ${MIN_LOGO_DIMENSION_PX}x${MIN_LOGO_DIMENSION_PX}px.`);
  }
  if (width > MAX_LOGO_DIMENSION_PX || height > MAX_LOGO_DIMENSION_PX) {
    return fail(`Logo must be smaller than ${MAX_LOGO_DIMENSION_PX}x${MAX_LOGO_DIMENSION_PX}px.`);
  }
  return ok();
}

/** Combined synchronous checks (type + size) that don't require decoding the image. */
export function validateLogoFile(file: LogoFileLike): LogoValidationResult {
  const typeResult = validateLogoFileType(file);
  if (!typeResult.valid) return typeResult;
  return validateLogoFileSize(file);
}

/**
 * Decodes an image file in the browser to read its pixel dimensions.
 * Browser-only — throws if called without a `window`/`Image` global.
 */
export async function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  if (typeof window === "undefined" || typeof Image === "undefined") {
    throw new Error("readImageDimensions can only run in a browser environment.");
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    return await new Promise<{ width: number; height: number }>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = () => reject(new Error("Could not read image dimensions."));
      image.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const logoFileMetadataSchema = z.object({
  name: z.string().min(1).max(255),
  size: z
    .number()
    .int()
    .positive("The selected file is empty.")
    .max(MAX_LOGO_FILE_SIZE_BYTES, "Logo exceeds the maximum allowed size."),
  type: z.enum(ALLOWED_LOGO_MIME_TYPES, {
    errorMap: () => ({ message: "Logo must be a PNG, JPG, WEBP, or SVG file." }),
  }),
});

export type LogoFileMetadata = z.infer<typeof logoFileMetadataSchema>;
