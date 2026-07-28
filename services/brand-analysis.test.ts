import { beforeEach, describe, expect, it } from "vitest";
import { analyzeImageData, clearBrandAnalysisCache, hashImageData } from "@/services/brand-analysis";
import { DEFAULT_BRAND_COLORS } from "@/constants/design-defaults";
import { isValidHexColor } from "@/utils/color";

/**
 * Builds a synthetic `ImageData`-shaped object (jsdom does not implement the
 * real `ImageData` constructor) filled with a single RGBA pixel value, which
 * is all `analyzeImageData` needs since it only reads `data`/`width`/`height`.
 */
function makeSolidImageData(
  width: number,
  height: number,
  [r, g, b, a] = [0, 0, 0, 255],
): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = a;
  }
  return { data, width, height, colorSpace: "srgb" } as unknown as ImageData;
}

function makeImageDataFromPixels(width: number, height: number, pixels: number[][]): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    const [r, g, b, a] = pixels[i % pixels.length];
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = a;
  }
  return { data, width, height, colorSpace: "srgb" } as unknown as ImageData;
}

beforeEach(() => {
  clearBrandAnalysisCache();
});

describe("hashImageData", () => {
  it("produces the same hash for identical image data", () => {
    const a = makeSolidImageData(8, 8, [10, 20, 30, 255]);
    const b = makeSolidImageData(8, 8, [10, 20, 30, 255]);
    expect(hashImageData(a)).toBe(hashImageData(b));
  });

  it("produces a different hash when dimensions differ", () => {
    const a = makeSolidImageData(8, 8, [10, 20, 30, 255]);
    const b = makeSolidImageData(4, 4, [10, 20, 30, 255]);
    expect(hashImageData(a)).not.toBe(hashImageData(b));
  });

  it("produces a different hash when pixel content differs", () => {
    const a = makeSolidImageData(8, 8, [10, 20, 30, 255]);
    const b = makeSolidImageData(8, 8, [200, 20, 30, 255]);
    expect(hashImageData(a)).not.toBe(hashImageData(b));
  });
});

describe("analyzeImageData", () => {
  it("falls back to the default brand palette when the image has no usable colors", () => {
    // Entirely near-white: gets filtered out by the near-white background rule.
    const imageData = makeSolidImageData(10, 10, [250, 250, 250, 255]);
    const result = analyzeImageData(imageData);
    expect(result.colors).toEqual(DEFAULT_BRAND_COLORS);
  });

  it("falls back to the default brand palette for fully transparent images", () => {
    const imageData = makeSolidImageData(10, 10, [255, 0, 0, 0]);
    const result = analyzeImageData(imageData);
    expect(result.colors).toEqual(DEFAULT_BRAND_COLORS);
  });

  it("extracts a saturated logo color as the primary brand color", () => {
    const imageData = makeSolidImageData(10, 10, [255, 0, 0, 255]);
    const result = analyzeImageData(imageData);
    expect(result.colors.primary).toBe("#ff0000");
  });

  it("ignores near-white and near-black pixels when there is a real logo color present", () => {
    // Mostly white background with a strong saturated-red logo region.
    const pixels = [
      [255, 255, 255, 255],
      [255, 255, 255, 255],
      [255, 255, 255, 255],
      [220, 20, 20, 255],
    ];
    const imageData = makeImageDataFromPixels(20, 20, pixels);
    const result = analyzeImageData(imageData);
    expect(result.colors.primary.toLowerCase()).not.toBe("#ffffff");
  });

  it("produces every color field as a valid hex string", () => {
    const imageData = makeSolidImageData(10, 10, [64, 128, 200, 255]);
    const result = analyzeImageData(imageData);
    for (const value of Object.values(result.colors)) {
      expect(isValidHexColor(value)).toBe(true);
    }
  });

  it("recommends a typography style and a matching template id", () => {
    const imageData = makeSolidImageData(10, 10, [255, 0, 0, 255]);
    const result = analyzeImageData(imageData);
    expect(result.typography).toBe("modern");
    expect(result.recommendedTemplateId).toBe("display-modern-square");
  });

  it("notes when the logo has a limited color range", () => {
    const imageData = makeSolidImageData(10, 10, [255, 0, 0, 255]);
    const result = analyzeImageData(imageData);
    expect(result.notes.some((note) => /limited color range/i.test(note))).toBe(true);
  });

  it("caches results for identical image content", () => {
    const imageDataA = makeSolidImageData(6, 6, [12, 34, 56, 255]);
    const imageDataB = makeSolidImageData(6, 6, [12, 34, 56, 255]);
    const first = analyzeImageData(imageDataA);
    const second = analyzeImageData(imageDataB);
    expect(second).toBe(first);
  });

  it("does not reuse the cache after clearBrandAnalysisCache is called", () => {
    const imageData = makeSolidImageData(6, 6, [12, 34, 56, 255]);
    const first = analyzeImageData(imageData);
    clearBrandAnalysisCache();
    const second = analyzeImageData(imageData);
    expect(second).not.toBe(first);
    expect(second).toEqual(first);
  });
});
