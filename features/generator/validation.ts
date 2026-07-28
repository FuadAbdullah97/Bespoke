import { reviewUrlSchema } from "@/lib/validations/review-url";

export type ReviewUrlValidation =
  | { state: "empty" }
  | { state: "valid"; normalizedUrl: string }
  | { state: "invalid"; message: string };

/**
 * Shared review-URL validation used by the field itself, the export gate,
 * and the Save Design action — a single source of truth so an invalid link
 * can never silently slip past one surface and not another.
 */
export function validateReviewUrlValue(reviewUrl: string): ReviewUrlValidation {
  const trimmed = reviewUrl.trim();
  if (!trimmed) return { state: "empty" };

  const result = reviewUrlSchema.safeParse(trimmed);
  if (!result.success) {
    return {
      state: "invalid",
      message: result.error.issues[0]?.message ?? "Enter a valid Google review link.",
    };
  }
  return { state: "valid", normalizedUrl: result.data };
}

export function isReviewUrlReadyForExport(reviewUrl: string): boolean {
  return validateReviewUrlValue(reviewUrl).state === "valid";
}
