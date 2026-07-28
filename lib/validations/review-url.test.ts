import { describe, expect, it } from "vitest";
import { reviewUrlFormSchema, reviewUrlSchema } from "@/lib/validations/review-url";

describe("reviewUrlSchema", () => {
  const validUrls = [
    "https://g.page/r/lumiere-studio/review",
    "https://search.google.com/local/writereview?placeid=ChIJabc123",
    "https://www.google.com/maps/place/Some+Business/@1,2,3z",
    "https://maps.app.goo.gl/abc123",
    "https://goo.gl/maps/abc123",
    "https://maps.google.com/?cid=12345",
    "g.page/r/lumiere-studio/review",
    // Google restriction disabled — any http(s) link is accepted for now
    "https://example.com/review",
    "https://yelp.com/biz/some-business",
  ];

  it.each(validUrls)("accepts a valid URL: %s", (url) => {
    const result = reviewUrlSchema.safeParse(url);
    expect(result.success).toBe(true);
  });

  const invalidUrls = ["", "not a url at all", "ftp://g.page/r/xyz"];

  it.each(invalidUrls)("rejects a non-http URL: %s", (url) => {
    const result = reviewUrlSchema.safeParse(url);
    expect(result.success).toBe(false);
  });

  it("rejects overly long URLs", () => {
    const longUrl = `https://g.page/r/${"a".repeat(2100)}/review`;
    const result = reviewUrlSchema.safeParse(longUrl);
    expect(result.success).toBe(false);
  });

  it("trims whitespace and normalizes the URL on success", () => {
    const result = reviewUrlSchema.safeParse("  https://g.page/r/lumiere-studio/review/  ");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("https://g.page/r/lumiere-studio/review");
    }
  });

  it("adds https:// to protocol-relative valid hosts", () => {
    const result = reviewUrlSchema.safeParse("g.page/r/lumiere-studio/review");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.startsWith("https://")).toBe(true);
    }
  });
});

describe("reviewUrlFormSchema", () => {
  it("validates an object with a reviewUrl field", () => {
    const result = reviewUrlFormSchema.safeParse({
      reviewUrl: "https://g.page/r/lumiere-studio/review",
    });
    expect(result.success).toBe(true);
  });

  it("accepts any http(s) link while Google restriction is disabled", () => {
    const result = reviewUrlFormSchema.safeParse({ reviewUrl: "https://example.com" });
    expect(result.success).toBe(true);
  });

  it("requires the reviewUrl field to be present", () => {
    const result = reviewUrlFormSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
