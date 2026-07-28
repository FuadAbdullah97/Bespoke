import type { BrandColors } from "@/types/brand";
import type { Json, SavedDesignRow } from "@/types/database";

export const QR_CORNER_STYLES = ["square", "rounded", "dot"] as const;
export type QrCornerStyle = (typeof QR_CORNER_STYLES)[number];

export const QR_FRAME_STYLES = ["none", "simple", "rounded", "scan-me"] as const;
export type QrFrameStyle = (typeof QR_FRAME_STYLES)[number];

export const QR_LOGO_PLACEMENTS = ["none", "center"] as const;
export type QrLogoPlacement = (typeof QR_LOGO_PLACEMENTS)[number];

export const QR_ERROR_CORRECTION_LEVELS = ["L", "M", "Q", "H"] as const;
/** PRD mandates the highest practical error correction; "H" is the default. */
export type QrErrorCorrectionLevel = (typeof QR_ERROR_CORRECTION_LEVELS)[number];

export const EXPORT_FORMATS = ["png", "jpg", "pdf", "svg"] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export interface QrCustomization {
  foregroundColor: string;
  backgroundColor: string;
  cornerStyle: QrCornerStyle;
  frameStyle: QrFrameStyle;
  logoPlacement: QrLogoPlacement;
  quietZone: number;
  errorCorrectionLevel: QrErrorCorrectionLevel;
}

export interface CardContent {
  headline: string;
  supportingText: string;
  callToAction: string;
  showInstructions: boolean;
}

export interface BorderSettings {
  enabled: boolean;
  width: number;
  rounded: boolean;
  color: string;
}

/**
 * The full configurable state of a QR card design. Persisted as the
 * `layout_settings` jsonb column on `saved_designs`. Never store rendered
 * output (png/pdf) — regenerate from this configuration instead.
 */
export interface LayoutSettings {
  colors: BrandColors;
  qr: QrCustomization;
  content: CardContent;
  border: BorderSettings;
  padding: number;
  logoUrl: string | null;
}

export interface SavedDesign {
  id: string;
  userId: string;
  name: string;
  templateId: string;
  brandProfileId: string | null;
  layoutSettings: LayoutSettings;
  reviewLink: string;
  designVersion: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * `LayoutSettings` is a plain, JSON-serializable object; this cast just
 * satisfies the structural `Json` type (which requires an index signature)
 * for writes to the `layout_settings` jsonb column.
 */
export function layoutSettingsToJson(settings: LayoutSettings): Json {
  return settings as unknown as Json;
}

export function isLayoutSettings(value: unknown): value is LayoutSettings {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.colors === "object" &&
    candidate.colors !== null &&
    typeof candidate.qr === "object" &&
    candidate.qr !== null &&
    typeof candidate.content === "object" &&
    candidate.content !== null &&
    typeof candidate.border === "object" &&
    candidate.border !== null &&
    typeof candidate.padding === "number"
  );
}

export function savedDesignFromRow(row: SavedDesignRow, fallback: LayoutSettings): SavedDesign {
  const layoutSettings = isLayoutSettings(row.layout_settings) ? row.layout_settings : fallback;
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    templateId: row.template_id,
    brandProfileId: row.brand_profile_id,
    layoutSettings,
    reviewLink: row.review_link ?? "",
    designVersion: row.design_version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
