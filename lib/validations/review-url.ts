import { z } from "zod";
import {
  ENFORCE_GOOGLE_REVIEW_URL,
  isGoogleReviewUrl,
  isHttpUrl,
  normalizeGoogleReviewUrl,
} from "@/utils/url";

/**
 * Review link schema.
 *
 * Google-host restriction is currently disabled (`ENFORCE_GOOGLE_REVIEW_URL`).
 * Any valid http(s) URL passes. Flip that flag to restore Google-only checks
 * without changing this schema shape.
 */
export const reviewUrlSchema = z
  .string()
  .trim()
  .min(1, "A review link is required.")
  .max(2048, "URL is too long.")
  .refine((value) => isHttpUrl(value), {
    message: "Enter a valid link (e.g. https://…).",
  })
  .refine((value) => !ENFORCE_GOOGLE_REVIEW_URL || isGoogleReviewUrl(value), {
    message:
      "This doesn't look like a Google review link. Use your Google Business Profile's \"Get more reviews\" link.",
  })
  .transform((value) => normalizeGoogleReviewUrl(value) ?? value);

export type ReviewUrlInput = z.infer<typeof reviewUrlSchema>;

export const reviewUrlFormSchema = z.object({
  reviewUrl: reviewUrlSchema,
});

export type ReviewUrlFormValues = z.infer<typeof reviewUrlFormSchema>;
