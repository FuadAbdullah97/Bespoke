import type { BrandProfileRow, Json } from "@/types/database";

/**
 * The seven brand colors extracted/curated per the PRD's "AI Brand Matching"
 * and "Color Extraction Rules" sections. Every design surface derives its
 * palette from this shape.
 */
export interface BrandColors {
  primary: string;
  secondary: string;
  accent: string;
  neutral: string;
  text: string;
  qr: string;
  border: string;
}

export const TYPOGRAPHY_STYLES = [
  "luxury",
  "editorial",
  "modern",
  "minimal",
  "medical",
  "soft",
  "elegant",
] as const;

/**
 * Typography personality recommended by brand analysis (see PRD "Typography
 * Matching"). Purely descriptive — the actual font pairing lives in
 * constants and is looked up by this key.
 */
export type TypographyStyle = (typeof TYPOGRAPHY_STYLES)[number];

export function isTypographyStyle(value: string): value is TypographyStyle {
  return (TYPOGRAPHY_STYLES as readonly string[]).includes(value);
}

/**
 * Simple, MVP-scoped email preference toggles (PRD "Settings" -> "Email
 * Preferences"). Stored on the brand profile so it extends the existing
 * workspace instead of creating a duplicate table.
 */
export interface EmailPreferences {
  productUpdates: boolean;
  reviewTips: boolean;
  marketing: boolean;
}

export const DEFAULT_EMAIL_PREFERENCES: EmailPreferences = {
  productUpdates: true,
  reviewTips: true,
  marketing: false,
};

export function isEmailPreferences(value: unknown): value is EmailPreferences {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.productUpdates === "boolean" &&
    typeof candidate.reviewTips === "boolean" &&
    typeof candidate.marketing === "boolean"
  );
}

export function emailPreferencesToJson(preferences: EmailPreferences): Json {
  return preferences as unknown as Json;
}

/**
 * Client-facing brand profile, derived from `BrandProfileRow` but with
 * colors grouped and nullable fields normalized for form consumption.
 */
export interface BrandProfile {
  id: string;
  businessName: string;
  logoUrl: string | null;
  colors: BrandColors;
  typography: TypographyStyle;
  website: string;
  instagram: string;
  phone: string;
  address: string;
  reviewLink: string;
  preferredTemplateId: string | null;
  emailPreferences: EmailPreferences;
  createdAt: string;
  updatedAt: string;
}

export function brandProfileFromRow(row: BrandProfileRow): BrandProfile {
  return {
    id: row.id,
    businessName: row.business_name ?? "",
    logoUrl: row.logo_url,
    colors: {
      primary: row.primary_color,
      secondary: row.secondary_color,
      accent: row.accent_color,
      neutral: row.neutral_color,
      text: row.text_color,
      qr: row.qr_color,
      border: row.border_color,
    },
    typography: isTypographyStyle(row.typography) ? row.typography : "modern",
    website: row.website ?? "",
    instagram: row.instagram ?? "",
    phone: row.phone ?? "",
    address: row.address ?? "",
    reviewLink: row.review_link ?? "",
    preferredTemplateId: row.preferred_template_id,
    emailPreferences: isEmailPreferences(row.email_preferences)
      ? row.email_preferences
      : DEFAULT_EMAIL_PREFERENCES,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Partial brand profile shape produced by client-side color extraction,
 * before the user has confirmed/saved it. Recommendations only — the PRD
 * mandates users retain full control over every suggestion.
 */
export interface BrandRecommendation {
  colors: BrandColors;
  typography: TypographyStyle;
  recommendedTemplateId: string | null;
  notes: string[];
}
