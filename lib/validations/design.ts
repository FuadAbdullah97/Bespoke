import { z } from "zod";
import { brandColorsSchema } from "@/lib/validations/brand";
import {
  QR_CORNER_STYLES,
  QR_ERROR_CORRECTION_LEVELS,
  QR_FRAME_STYLES,
  QR_LOGO_PLACEMENTS,
} from "@/types/design";
import { isValidHexColor } from "@/utils/color";

const hexColorSchema = z
  .string()
  .trim()
  .refine((value) => isValidHexColor(value), { message: "Enter a valid hex color (e.g. #1A1A1A)." });

export const qrCustomizationSchema = z.object({
  foregroundColor: hexColorSchema,
  backgroundColor: hexColorSchema,
  cornerStyle: z.enum(QR_CORNER_STYLES),
  frameStyle: z.enum(QR_FRAME_STYLES),
  logoPlacement: z.enum(QR_LOGO_PLACEMENTS),
  quietZone: z.number().int().min(0).max(16),
  errorCorrectionLevel: z.enum(QR_ERROR_CORRECTION_LEVELS),
});

export const cardContentSchema = z.object({
  headline: z.string().trim().max(80, "Headline is too long."),
  supportingText: z.string().trim().max(200, "Supporting text is too long."),
  callToAction: z.string().trim().max(40, "Call to action is too long."),
  showInstructions: z.boolean(),
});

export const borderSettingsSchema = z.object({
  enabled: z.boolean(),
  width: z.number().min(0).max(24),
  rounded: z.boolean(),
  color: hexColorSchema,
});

export const layoutSettingsSchema = z.object({
  colors: brandColorsSchema,
  qr: qrCustomizationSchema,
  content: cardContentSchema,
  border: borderSettingsSchema,
  padding: z.number().min(0).max(200),
  logoUrl: z.string().trim().url().nullable(),
});

export type LayoutSettingsInput = z.infer<typeof layoutSettingsSchema>;

export const createDesignSchema = z.object({
  name: z.string().trim().min(1, "Design name is required.").max(120, "Design name is too long."),
  templateId: z.string().trim().min(1, "Template is required.").max(120),
  brandProfileId: z.string().uuid().nullable().optional(),
  layoutSettings: layoutSettingsSchema,
  reviewLink: z.string().trim().max(2048).optional(),
});

export type CreateDesignInput = z.infer<typeof createDesignSchema>;

export const updateDesignSchema = createDesignSchema.partial();

export type UpdateDesignInput = z.infer<typeof updateDesignSchema>;

export const designIdSchema = z.string().uuid("Invalid design id.");
