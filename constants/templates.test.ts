import { describe, expect, it } from "vitest";
import { isValidHexColor } from "@/utils/color";
import {
  FREE_TEMPLATES,
  getTemplateById,
  getTemplatesByCategory,
  PREMIUM_TEMPLATES,
  TEMPLATE_CATEGORIES,
  TEMPLATE_STYLES,
  TEMPLATES,
} from "@/constants/templates";

const REQUIRED_STRING_FIELDS = [
  "id",
  "name",
  "description",
  "recommendedUse",
  "printRecommendation",
  "category",
  "style",
  "orientation",
  "defaultHeadline",
  "defaultSupporting",
] as const;

describe("TEMPLATES catalog", () => {
  it("is non-empty", () => {
    expect(TEMPLATES.length).toBeGreaterThan(0);
  });

  it("has unique template ids", () => {
    const ids = TEMPLATES.map((template) => template.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(TEMPLATES.map((template) => [template.id, template] as const))(
    "template %s has all required non-empty string fields",
    (_id, template) => {
      for (const field of REQUIRED_STRING_FIELDS) {
        const value = template[field];
        expect(typeof value).toBe("string");
        expect((value as string).length).toBeGreaterThan(0);
      }
    },
  );

  it.each(TEMPLATES.map((template) => [template.id, template] as const))(
    "template %s has a valid category and style from the known enums",
    (_id, template) => {
      expect(TEMPLATE_CATEGORIES.map((c) => c.value)).toContain(template.category);
      expect(TEMPLATE_STYLES.map((s) => s.value)).toContain(template.style);
    },
  );

  it.each(TEMPLATES.map((template) => [template.id, template] as const))(
    "template %s has positive physical dimensions",
    (_id, template) => {
      expect(template.size.widthIn).toBeGreaterThan(0);
      expect(template.size.heightIn).toBeGreaterThan(0);
    },
  );

  it.each(TEMPLATES.map((template) => [template.id, template] as const))(
    "template %s has valid hex colors in its layout",
    (_id, template) => {
      expect(isValidHexColor(template.layout.background)).toBe(true);
      expect(isValidHexColor(template.layout.textColor)).toBe(true);
      expect(isValidHexColor(template.layout.accentColor)).toBe(true);
    },
  );

  it.each(TEMPLATES.map((template) => [template.id, template] as const))(
    "template %s declares isPremium as a boolean",
    (_id, template) => {
      expect(typeof template.isPremium).toBe("boolean");
    },
  );
});

describe("FREE_TEMPLATES / PREMIUM_TEMPLATES", () => {
  it("includes at least one free template", () => {
    expect(FREE_TEMPLATES.length).toBeGreaterThan(0);
    expect(FREE_TEMPLATES.every((template) => !template.isPremium)).toBe(true);
  });

  it("includes at least one premium template", () => {
    expect(PREMIUM_TEMPLATES.length).toBeGreaterThan(0);
    expect(PREMIUM_TEMPLATES.every((template) => template.isPremium)).toBe(true);
  });

  it("partitions the full catalog with no overlap and no omissions", () => {
    expect(FREE_TEMPLATES.length + PREMIUM_TEMPLATES.length).toBe(TEMPLATES.length);
  });
});

describe("getTemplateById", () => {
  it("returns the matching template for a known id", () => {
    const first = TEMPLATES[0];
    expect(getTemplateById(first.id)).toEqual(first);
  });

  it("returns undefined for an unknown id", () => {
    expect(getTemplateById("does-not-exist")).toBeUndefined();
  });
});

describe("getTemplatesByCategory", () => {
  it("only returns templates matching the requested category", () => {
    const category = TEMPLATES[0].category;
    const results = getTemplatesByCategory(category);
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((template) => template.category === category)).toBe(true);
  });

  it("returns an empty array when no templates match", () => {
    // @ts-expect-error intentionally passing an unregistered category for the empty-result case
    expect(getTemplatesByCategory("nonexistent-category")).toEqual([]);
  });
});
