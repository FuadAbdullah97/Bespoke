/**
 * Google Review URL helpers. Per the PRD, Bespoke supports Google Review
 * links only during the MVP — invalid links must never silently produce a
 * broken QR code.
 *
 * TEMPORARY: Google-host restriction is disabled (`ENFORCE_GOOGLE_REVIEW_URL = false`).
 * Any well-formed http(s) URL is accepted. Keep `isGoogleReviewUrl` intact so we
 * can re-enable the stricter check without rewriting callers.
 */

/** Flip to `true` to restore Google Business Profile–only link validation. */
export const ENFORCE_GOOGLE_REVIEW_URL = false;

const GOOGLE_REVIEW_HOSTNAMES = new Set([
  "g.page",
  "search.google.com",
  "www.google.com",
  "google.com",
  "maps.app.goo.gl",
  "goo.gl",
  "maps.google.com",
]);

function tryParseUrl(rawValue: string): URL | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;
  // Only add https:// when no scheme is present (avoid turning ftp:// into https://ftp://…).
  const withProtocol = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    return new URL(withProtocol);
  } catch {
    return null;
  }
}

/** True when the value is any parseable http(s) URL. */
export function isHttpUrl(rawValue: string): boolean {
  const url = tryParseUrl(rawValue);
  if (!url) return false;
  return url.protocol === "http:" || url.protocol === "https:";
}

/**
 * Returns true when the URL points to a recognized Google review surface:
 * - g.page short links (e.g. g.page/r/xxxx/review)
 * - search.google.com/local/writereview
 * - google.com/maps place links and maps write-review action links
 * - maps.app.goo.gl / goo.gl short links (resolve to the above)
 *
 * Kept for future re-enable via `ENFORCE_GOOGLE_REVIEW_URL`.
 */
export function isGoogleReviewUrl(rawValue: string): boolean {
  const url = tryParseUrl(rawValue);
  if (!url) return false;

  const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
  const normalizedHost = hostname === "google.com" ? "www.google.com" : hostname;

  if (!GOOGLE_REVIEW_HOSTNAMES.has(hostname) && !GOOGLE_REVIEW_HOSTNAMES.has(normalizedHost)) {
    return false;
  }

  switch (hostname) {
    case "g.page":
      return url.pathname.length > 1;
    case "goo.gl":
    case "maps.app.goo.gl":
      return url.pathname.length > 1;
    case "search.google.com":
      return url.pathname.startsWith("/local/writereview") && url.searchParams.has("placeid");
    case "google.com":
    case "www.google.com":
      return (
        url.pathname.startsWith("/maps/place/") ||
        url.pathname === "/maps" ||
        (url.pathname.startsWith("/maps") && url.searchParams.has("cid"))
      );
    case "maps.google.com":
      return true;
    default:
      return false;
  }
}

/**
 * Normalizes a review URL: trims whitespace, adds `https://` if missing,
 * and strips a trailing slash. Returns `null` when the URL is not usable.
 */
export function normalizeGoogleReviewUrl(rawValue: string): string | null {
  if (ENFORCE_GOOGLE_REVIEW_URL) {
    if (!isGoogleReviewUrl(rawValue)) return null;
  } else if (!isHttpUrl(rawValue)) {
    return null;
  }

  const url = tryParseUrl(rawValue);
  if (!url) return null;
  const normalized = url.toString();
  return normalized.endsWith("/") ? normalized.slice(0, -1) : normalized;
}

export interface ReviewUrlValidationResult {
  valid: boolean;
  normalizedUrl: string | null;
  errorMessage: string | null;
}

/** User-facing validation used by forms. */
export function validateReviewUrl(rawValue: string): ReviewUrlValidationResult {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { valid: false, normalizedUrl: null, errorMessage: "A review link is required." };
  }

  const url = tryParseUrl(trimmed);
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
    return { valid: false, normalizedUrl: null, errorMessage: "Enter a valid link (e.g. https://…)." };
  }

  // Google-only check kept but disabled for now.
  if (ENFORCE_GOOGLE_REVIEW_URL && !isGoogleReviewUrl(trimmed)) {
    return {
      valid: false,
      normalizedUrl: null,
      errorMessage:
        "This doesn't look like a Google review link. Use your Google Business Profile's \"Get more reviews\" link.",
    };
  }

  return { valid: true, normalizedUrl: normalizeGoogleReviewUrl(trimmed), errorMessage: null };
}
