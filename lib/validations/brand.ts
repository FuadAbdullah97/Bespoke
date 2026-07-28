import { z } from "zod";
import { isValidHexColor } from "@/utils/color";
import { TYPOGRAPHY_STYLES } from "@/types/brand";
import { reviewUrlSchema } from "@/lib/validations/review-url";

const hexColorSchema = z
  .string()
  .trim()
  .refine((value) => isValidHexColor(value), { message: "Enter a valid hex color (e.g. #1A1A1A)." });

export const brandColorsSchema = z.object({
  primary: hexColorSchema,
  secondary: hexColorSchema,
  accent: hexColorSchema,
  neutral: hexColorSchema,
  text: hexColorSchema,
  qr: hexColorSchema,
  border: hexColorSchema,
});

export const typographyStyleSchema = z.enum(TYPOGRAPHY_STYLES);

const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .or(z.literal(""))
    .transform((value) => value ?? "");

const websiteSchema = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .or(z.literal(""))
  .transform((value) => value ?? "")
  .refine(
    (value) => {
      if (!value) return true;
      try {
        new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
        return true;
      } catch {
        return false;
      }
    },
    { message: "Enter a valid website URL." },
  );

const instagramSchema = z
  .string()
  .trim()
  .max(120)
  .optional()
  .or(z.literal(""))
  .transform((value) => value ?? "")
  .refine((value) => !value || /^@?[a-zA-Z0-9._]{1,30}$/.test(value.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/$/, "")), {
    message: "Enter a valid Instagram handle or profile URL.",
  });

const phoneSchema = z
  .string()
  .trim()
  .max(30)
  .optional()
  .or(z.literal(""))
  .transform((value) => value ?? "")
  .refine((value) => !value || /^[+()\-.\s\d]{6,30}$/.test(value), {
    message: "Enter a valid phone number.",
  });

export const brandProfileFormSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(1, "Business name is required.")
    .max(120, "Business name is too long."),
  logoUrl: z.string().trim().url().nullable().optional(),
  colors: brandColorsSchema,
  typography: typographyStyleSchema,
  website: websiteSchema,
  instagram: instagramSchema,
  phone: phoneSchema,
  address: optionalTrimmedString(240),
  reviewLink: z.union([reviewUrlSchema, z.literal("")]).optional().transform((v) => v ?? ""),
  preferredTemplateId: z.string().trim().max(120).nullable().optional(),
});

export type BrandProfileFormValues = z.infer<typeof brandProfileFormSchema>;

/**
 * Several fields in `brandProfileFormSchema` use `.transform()` (e.g. `""`
 * fallbacks), so its input shape (what `react-hook-form` binds fields to)
 * differs from its output shape (what a submit handler receives). Form
 * components must type `register`/`control` against this input type; only
 * the resolved submit handler should use `BrandProfileFormValues`.
 */
export type BrandProfileFormInput = z.input<typeof brandProfileFormSchema>;

/** Partial schema for autosave/patch-style updates (e.g. a single field change). */
export const brandProfilePatchSchema = brandProfileFormSchema.partial();

export type BrandProfilePatchValues = z.infer<typeof brandProfilePatchSchema>;
