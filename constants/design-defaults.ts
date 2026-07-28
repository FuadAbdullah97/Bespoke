import type { BrandColors } from "@/types/brand";
import type { LayoutSettings } from "@/types/design";

/** Matches the column defaults in `supabase/schema.sql` so new brand profiles and designs stay visually consistent. */
export const DEFAULT_BRAND_COLORS: BrandColors = {
  primary: "#1A1A1A",
  secondary: "#4B4B4B",
  accent: "#C9A227",
  neutral: "#F5F5F0",
  text: "#1A1A1A",
  qr: "#1A1A1A",
  border: "#E5E5E0",
};

export function createDefaultLayoutSettings(colors: BrandColors = DEFAULT_BRAND_COLORS): LayoutSettings {
  return {
    colors,
    qr: {
      foregroundColor: colors.qr,
      backgroundColor: colors.neutral,
      cornerStyle: "square",
      frameStyle: "none",
      logoPlacement: "none",
      quietZone: 4,
      errorCorrectionLevel: "H",
    },
    content: {
      headline: "Leave Us A Review",
      supportingText: "Simply scan the QR code to leave your Google Review.",
      callToAction: "Scan To Review",
      showInstructions: true,
    },
    border: {
      enabled: true,
      width: 1,
      rounded: true,
      color: colors.border,
    },
    padding: 32,
    logoUrl: null,
  };
}
