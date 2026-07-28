import type { ExportFormat } from "@/types/design";

const UNSAFE_FILENAME_CHARS = /[^a-z0-9-]+/g;

/** Converts arbitrary text into a lowercase, hyphenated, filesystem-safe slug. */
export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(UNSAFE_FILENAME_CHARS, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

function todayStamp(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export interface ExportFilenameOptions {
  businessName: string;
  templateName?: string;
  format: ExportFormat;
  date?: Date;
}

/**
 * Builds a human-readable, collision-resistant filename for an exported
 * design, e.g. `bright-smile-dental-minimal-frame-20260724.png`.
 */
export function buildExportFilename({
  businessName,
  templateName,
  format,
  date,
}: ExportFilenameOptions): string {
  const parts = [slugify(businessName) || "bespoke-design"];
  if (templateName) {
    const templateSlug = slugify(templateName);
    if (templateSlug) parts.push(templateSlug);
  }
  parts.push(todayStamp(date));
  return `${parts.join("-")}.${format}`;
}

const MIME_TYPES_BY_FORMAT: Record<ExportFormat, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  pdf: "application/pdf",
  svg: "image/svg+xml",
};

export function mimeTypeForExportFormat(format: ExportFormat): string {
  return MIME_TYPES_BY_FORMAT[format];
}
