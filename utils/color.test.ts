import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  darken,
  getReadableTextColor,
  hexToRgb,
  hslToRgb,
  isLightColor,
  isNearBlack,
  isNearWhite,
  isValidHexColor,
  lighten,
  luminanceFromHex,
  meetsAccessibleContrast,
  mixHexColors,
  relativeLuminance,
  rgbToHex,
  rgbToHsl,
  rotateHue,
  saturation,
} from "@/utils/color";

describe("isValidHexColor", () => {
  it("accepts 6-digit hex colors", () => {
    expect(isValidHexColor("#1A1A1A")).toBe(true);
    expect(isValidHexColor("#ffffff")).toBe(true);
  });

  it("accepts 3-digit shorthand hex colors", () => {
    expect(isValidHexColor("#fff")).toBe(true);
    expect(isValidHexColor("#A0B")).toBe(true);
  });

  it("trims surrounding whitespace before validating", () => {
    expect(isValidHexColor("  #ffffff  ")).toBe(true);
  });

  it("rejects malformed hex strings", () => {
    expect(isValidHexColor("1A1A1A")).toBe(false); // missing #
    expect(isValidHexColor("#GGGGGG")).toBe(false); // invalid characters
    expect(isValidHexColor("#12345")).toBe(false); // wrong length
    expect(isValidHexColor("")).toBe(false);
    expect(isValidHexColor("red")).toBe(false);
  });
});

describe("hexToRgb", () => {
  it("converts a 6-digit hex color to rgb", () => {
    expect(hexToRgb("#000000")).toEqual({ r: 0, g: 0, b: 0 });
    expect(hexToRgb("#FFFFFF")).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb("#1A1A1A")).toEqual({ r: 26, g: 26, b: 26 });
  });

  it("expands 3-digit shorthand hex before converting", () => {
    expect(hexToRgb("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb("#000")).toEqual({ r: 0, g: 0, b: 0 });
  });

  it("returns null for invalid input", () => {
    expect(hexToRgb("not-a-color")).toBeNull();
    expect(hexToRgb("#zzzzzz")).toBeNull();
  });
});

describe("rgbToHex", () => {
  it("converts rgb back to a lowercase hex string", () => {
    expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe("#000000");
    expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe("#ffffff");
  });

  it("clamps and rounds out-of-range channel values", () => {
    expect(rgbToHex({ r: -10, g: 300, b: 127.6 })).toBe("#00ff80");
  });
});

describe("relativeLuminance / luminanceFromHex", () => {
  it("gives white the maximum luminance and black the minimum", () => {
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 5);
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBeCloseTo(0, 5);
  });

  it("matches relativeLuminance when driven from a hex string", () => {
    expect(luminanceFromHex("#FFFFFF")).toBeCloseTo(relativeLuminance({ r: 255, g: 255, b: 255 }), 10);
  });

  it("treats invalid hex input as black (luminance 0)", () => {
    expect(luminanceFromHex("not-a-color")).toBe(0);
  });
});

describe("contrastRatio", () => {
  it("returns the maximum ratio (21:1) for black on white", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 0);
  });

  it("returns 1:1 for identical colors", () => {
    expect(contrastRatio("#1A1A1A", "#1A1A1A")).toBeCloseTo(1, 5);
  });

  it("is symmetric regardless of argument order", () => {
    const a = contrastRatio("#1A1A1A", "#F5F5F0");
    const b = contrastRatio("#F5F5F0", "#1A1A1A");
    expect(a).toBeCloseTo(b, 10);
  });
});

describe("isLightColor", () => {
  it("treats white as light and black as dark", () => {
    expect(isLightColor("#FFFFFF")).toBe(true);
    expect(isLightColor("#000000")).toBe(false);
  });

  it("respects a custom threshold", () => {
    expect(isLightColor("#808080", 0)).toBe(true);
    expect(isLightColor("#808080", 0.99)).toBe(false);
  });
});

describe("getReadableTextColor", () => {
  it("picks black text on light backgrounds", () => {
    expect(getReadableTextColor("#FFFFFF")).toBe("#000000");
  });

  it("picks white text on dark backgrounds", () => {
    expect(getReadableTextColor("#000000")).toBe("#FFFFFF");
  });
});

describe("meetsAccessibleContrast", () => {
  it("passes for black-on-white at the default WCAG AA ratio", () => {
    expect(meetsAccessibleContrast("#000000", "#FFFFFF")).toBe(true);
  });

  it("fails for low-contrast pairs", () => {
    expect(meetsAccessibleContrast("#FEFEFE", "#FFFFFF")).toBe(false);
  });

  it("honors a custom minimum ratio", () => {
    expect(meetsAccessibleContrast("#777777", "#FFFFFF", 1)).toBe(true);
    expect(meetsAccessibleContrast("#777777", "#FFFFFF", 20)).toBe(false);
  });
});

describe("isNearWhite / isNearBlack", () => {
  it("flags colors within threshold of white", () => {
    expect(isNearWhite({ r: 250, g: 250, b: 250 })).toBe(true);
    expect(isNearWhite({ r: 200, g: 200, b: 200 })).toBe(false);
  });

  it("flags colors within threshold of black", () => {
    expect(isNearBlack({ r: 5, g: 5, b: 5 })).toBe(true);
    expect(isNearBlack({ r: 50, g: 50, b: 50 })).toBe(false);
  });
});

describe("saturation", () => {
  it("returns 0 for grayscale colors", () => {
    expect(saturation({ r: 128, g: 128, b: 128 })).toBe(0);
    expect(saturation({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(saturation({ r: 255, g: 255, b: 255 })).toBe(0);
  });

  it("returns 1 for fully saturated primary colors", () => {
    expect(saturation({ r: 255, g: 0, b: 0 })).toBeCloseTo(1, 5);
  });
});

describe("mixHexColors / lighten / darken", () => {
  it("returns the source color at amount 0 and the target color at amount 1", () => {
    expect(mixHexColors("#000000", "#FFFFFF", 0)).toBe("#000000");
    expect(mixHexColors("#000000", "#FFFFFF", 1)).toBe("#ffffff");
  });

  it("clamps amount to the [0, 1] range", () => {
    expect(mixHexColors("#000000", "#FFFFFF", -5)).toBe("#000000");
    expect(mixHexColors("#000000", "#FFFFFF", 5)).toBe("#ffffff");
  });

  it("lightens toward white and darkens toward black", () => {
    expect(lighten("#000000", 1)).toBe("#ffffff");
    expect(darken("#FFFFFF", 1)).toBe("#000000");
  });

  it("falls back to the source color for invalid hex input", () => {
    expect(mixHexColors("not-a-color", "#FFFFFF", 0.5)).toBe("not-a-color");
  });
});

describe("rgbToHsl / hslToRgb", () => {
  it("round-trips pure red through hsl and back", () => {
    const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
    expect(hsl.h).toBeCloseTo(0, 0);
    expect(hsl.s).toBeCloseTo(1, 5);
    expect(hsl.l).toBeCloseTo(0.5, 5);
    expect(hslToRgb(hsl)).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("treats grayscale colors as zero saturation", () => {
    const hsl = rgbToHsl({ r: 128, g: 128, b: 128 });
    expect(hsl.s).toBe(0);
  });
});

describe("rotateHue", () => {
  it("rotating by 360 degrees returns to (approximately) the same color", () => {
    const original = "#3366cc";
    const rotated = rotateHue(original, 360);
    const rgbOriginal = hexToRgb(original)!;
    const rgbRotated = hexToRgb(rotated)!;
    expect(Math.abs(rgbOriginal.r - rgbRotated.r)).toBeLessThanOrEqual(2);
    expect(Math.abs(rgbOriginal.g - rgbRotated.g)).toBeLessThanOrEqual(2);
    expect(Math.abs(rgbOriginal.b - rgbRotated.b)).toBeLessThanOrEqual(2);
  });

  it("returns the original hex for invalid input", () => {
    expect(rotateHue("not-a-color", 35)).toBe("not-a-color");
  });
});
