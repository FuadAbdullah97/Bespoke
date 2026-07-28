import type { BrandColors } from "@/types/brand";
import type { TemplateColorOverride, TemplateQrOptions } from "@/components/templates/TemplateRenderer";

/** Maps a full brand palette onto the subset of overrides `TemplateRenderer` understands for the card's chrome. */
export function toTemplateColorOverride(colors: BrandColors | null): TemplateColorOverride | undefined {
  if (!colors) return undefined;
  return { background: colors.neutral, textColor: colors.text, accentColor: colors.accent };
}

/** Maps a full brand palette onto QR-specific rendering options, keeping the QR module color distinct from body text. */
export function toTemplateQrOptions(colors: BrandColors | null): TemplateQrOptions | undefined {
  if (!colors) return undefined;
  return { fgColor: colors.qr, bgColor: colors.neutral };
}
