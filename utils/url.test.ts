import { describe, expect, it } from "vitest";
import {
  ENFORCE_GOOGLE_REVIEW_URL,
  isGoogleReviewUrl,
  isHttpUrl,
  normalizeGoogleReviewUrl,
  validateReviewUrl,
} from "@/utils/url";

describe("isGoogleReviewUrl", () => {
  it("accepts recognized Google review surfaces", () => {
    expect(isGoogleReviewUrl("https://g.page/r/lumiere-studio/review")).toBe(true);
    expect(isGoogleReviewUrl("https://search.google.com/local/writereview?placeid=abc")).toBe(true);
    expect(isGoogleReviewUrl("https://www.google.com/maps/place/Some+Business")).toBe(true);
    expect(isGoogleReviewUrl("https://google.com/maps?cid=12345")).toBe(true);
    expect(isGoogleReviewUrl("https://maps.app.goo.gl/xyz")).toBe(true);
    expect(isGoogleReviewUrl("https://goo.gl/maps/xyz")).toBe(true);
    expect(isGoogleReviewUrl("https://maps.google.com/anything")).toBe(true);
  });

  it("adds a protocol automatically when missing", () => {
    expect(isGoogleReviewUrl("g.page/r/lumiere-studio/review")).toBe(true);
  });

  it("rejects unrelated or malformed URLs", () => {
    expect(isGoogleReviewUrl("")).toBe(false);
    expect(isGoogleReviewUrl("not a url")).toBe(false);
    expect(isGoogleReviewUrl("https://example.com")).toBe(false);
    expect(isGoogleReviewUrl("https://yelp.com/biz/some-business")).toBe(false);
    expect(isGoogleReviewUrl("https://facebook.com/reviews")).toBe(false);
  });

  it("rejects bare hostnames without a meaningful path", () => {
    expect(isGoogleReviewUrl("https://g.page")).toBe(false);
    expect(isGoogleReviewUrl("https://g.page/")).toBe(false);
    expect(isGoogleReviewUrl("https://goo.gl")).toBe(false);
  });

  it("requires a placeid for search.google.com writereview links", () => {
    expect(isGoogleReviewUrl("https://search.google.com/local/writereview")).toBe(false);
    expect(isGoogleReviewUrl("https://search.google.com/local/writereview?placeid=abc")).toBe(true);
  });
});

describe("isHttpUrl", () => {
  it("accepts http(s) URLs", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
    expect(isHttpUrl("example.com/path")).toBe(true);
  });

  it("rejects non-urls", () => {
    expect(isHttpUrl("")).toBe(false);
    expect(isHttpUrl("not a url")).toBe(false);
  });
});

describe("normalizeGoogleReviewUrl", () => {
  it("returns a normalized URL with protocol and no trailing slash", () => {
    expect(normalizeGoogleReviewUrl("g.page/r/lumiere-studio/review/")).toBe(
      "https://g.page/r/lumiere-studio/review",
    );
  });

  it("normalizes any http URL while Google restriction is disabled", () => {
    if (ENFORCE_GOOGLE_REVIEW_URL) return;
    expect(normalizeGoogleReviewUrl("https://example.com/reviews/")).toBe(
      "https://example.com/reviews",
    );
  });

  it("returns null for empty input", () => {
    expect(normalizeGoogleReviewUrl("")).toBeNull();
  });
});

describe("validateReviewUrl", () => {
  it("returns valid: true with a normalized URL for good input", () => {
    const result = validateReviewUrl("https://g.page/r/lumiere-studio/review");
    expect(result).toEqual({
      valid: true,
      normalizedUrl: "https://g.page/r/lumiere-studio/review",
      errorMessage: null,
    });
  });

  it("reports a required-field error for empty input", () => {
    const result = validateReviewUrl("   ");
    expect(result.valid).toBe(false);
    expect(result.normalizedUrl).toBeNull();
    expect(result.errorMessage).toMatch(/required/i);
  });

  it("reports an invalid-URL error for unparsable input", () => {
    const result = validateReviewUrl("http://");
    expect(result.valid).toBe(false);
    expect(result.normalizedUrl).toBeNull();
  });

  it("accepts any http(s) URL while Google restriction is disabled", () => {
    if (ENFORCE_GOOGLE_REVIEW_URL) return;
    const result = validateReviewUrl("https://example.com/reviews");
    expect(result.valid).toBe(true);
    expect(result.normalizedUrl).toBe("https://example.com/reviews");
    expect(result.errorMessage).toBeNull();
  });
});
