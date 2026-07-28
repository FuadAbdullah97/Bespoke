import type { LayoutSettings } from "@/types/design";
import { createDefaultLayoutSettings, DEFAULT_BRAND_COLORS } from "@/constants/design-defaults";
import type { GeneratorDraft } from "@/features/generator/generator-store";

/**
 * `blob:`/`data:` URLs are only valid within the tab that created them —
 * never persist them. If the Supabase upload hasn't resolved to a durable
 * URL yet, treat the design as having no logo rather than saving a link
 * that will 404 on the next visit.
 */
function toPersistableLogoUrl(logoUrl: string | null): string | null {
  if (!logoUrl) return null;
  if (logoUrl.startsWith("blob:") || logoUrl.startsWith("data:")) return null;
  return logoUrl;
}

/** Maps the generator's simplified draft shape onto the full `LayoutSettings` persisted for a `SavedDesign`. */
export function buildLayoutSettingsFromDraft(draft: GeneratorDraft): LayoutSettings {
  const colors = draft.colors ?? DEFAULT_BRAND_COLORS;
  const base = createDefaultLayoutSettings(colors);

  return {
    ...base,
    content: {
      ...base.content,
      headline: draft.headline.trim() || base.content.headline,
      supportingText: draft.supporting.trim() || base.content.supportingText,
    },
    logoUrl: toPersistableLogoUrl(draft.logoUrl),
  };
}
