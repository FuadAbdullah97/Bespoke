/**
 * Client-side brand color extraction ("AI Brand Matching" in the PRD).
 *
 * No external AI API (e.g. Gemini) is required — this runs entirely in the
 * browser using the Canvas API. It samples pixel data from a logo image,
 * ignores transparent/near-white/near-black backgrounds, clusters the
 * remaining pixels into candidate brand colors, and derives a professionally
 * balanced 7-color palette plus a typography/template recommendation.
 *
 * Every result is a *suggestion*: callers must let users review and override
 * every field before saving (PRD: "Users must retain complete control over
 * every suggestion.").
 */

import {
  contrastRatio,
  darken,
  hexToRgb,
  isNearBlack,
  isNearWhite,
  lighten,
  rgbToHex,
  rgbToHsl,
  rotateHue,
  saturation,
  type RgbColor,
} from "@/utils/color";
import type { BrandColors, BrandRecommendation, TypographyStyle } from "@/types/brand";
import { DEFAULT_BRAND_COLORS } from "@/constants/design-defaults";
import { getTemplateById, type Template } from "@/constants/templates";

// ---------------------------------------------------------------------------
// Tunable constants
// ---------------------------------------------------------------------------

const ALPHA_THRESHOLD = 16; // ignore mostly-transparent pixels
const QUANTIZE_STEP = 24; // bucket size per RGB channel (0-255)
const MAX_ANALYSIS_DIMENSION = 128; // downscale target for performance
const MIN_COLOR_DISTANCE = 60; // minimum RGB euclidean distance between selected palette colors
const MAX_CACHE_ENTRIES = 30;

// ---------------------------------------------------------------------------
// Image source normalization
// ---------------------------------------------------------------------------

export type BrandImageSource = HTMLImageElement | HTMLCanvasElement | ImageBitmap;

function getSourceDimensions(source: BrandImageSource): { width: number; height: number } {
  if (source instanceof HTMLImageElement) {
    return { width: source.naturalWidth || source.width, height: source.naturalHeight || source.height };
  }
  return { width: source.width, height: source.height };
}

/** Draws an image source onto an offscreen canvas (downscaled for speed) and returns its pixel data. Browser-only. */
export function imageSourceToImageData(
  source: BrandImageSource,
  maxDimension = MAX_ANALYSIS_DIMENSION,
): ImageData {
  if (typeof document === "undefined") {
    throw new Error("imageSourceToImageData can only run in a browser environment.");
  }

  const { width, height } = getSourceDimensions(source);
  if (width <= 0 || height <= 0) {
    throw new Error("Image has no usable pixel dimensions.");
  }

  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Could not acquire a 2D canvas context for image analysis.");
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/** Loads a File/Blob into a decoded image source suitable for analysis. Browser-only. */
export async function loadImageSource(file: File | Blob): Promise<BrandImageSource> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }

  if (typeof document === "undefined" || typeof Image === "undefined") {
    throw new Error("loadImageSource can only run in a browser environment.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not decode the selected image."));
      image.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// ---------------------------------------------------------------------------
// Cache (by image content hash)
// ---------------------------------------------------------------------------

const analysisCache = new Map<string, BrandRecommendation>();

/** Cheap, non-cryptographic content hash over a sparse sample of pixels — good enough to key a memoization cache. */
export function hashImageData(imageData: ImageData): string {
  const { data, width, height } = imageData;
  const totalPixels = data.length / 4;
  const sampleCount = Math.min(totalPixels, 2048);
  const step = Math.max(1, Math.floor(totalPixels / sampleCount)) * 4;

  let hash = 2166136261; // FNV-1a offset basis
  for (let i = 0; i < data.length; i += step) {
    hash ^= data[i];
    hash = Math.imul(hash, 16777619);
    hash ^= data[i + 1] ?? 0;
    hash = Math.imul(hash, 16777619);
    hash ^= data[i + 2] ?? 0;
    hash = Math.imul(hash, 16777619);
  }

  return `${width}x${height}-${(hash >>> 0).toString(16)}`;
}

function cacheGet(key: string): BrandRecommendation | undefined {
  return analysisCache.get(key);
}

function cacheSet(key: string, value: BrandRecommendation): void {
  if (analysisCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = analysisCache.keys().next().value;
    if (oldestKey !== undefined) analysisCache.delete(oldestKey);
  }
  analysisCache.set(key, value);
}

export function clearBrandAnalysisCache(): void {
  analysisCache.clear();
}

// ---------------------------------------------------------------------------
// Color clustering
// ---------------------------------------------------------------------------

interface ColorCandidate {
  rgb: RgbColor;
  count: number;
  saturationScore: number;
}

function quantizeChannel(value: number): number {
  return Math.min(255, Math.round(value / QUANTIZE_STEP) * QUANTIZE_STEP);
}

function colorDistance(a: RgbColor, b: RgbColor): number {
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);
}

/**
 * Buckets pixels into a coarse color histogram, ignoring transparent and
 * near-white/near-black pixels so the extraction favors real brand colors
 * over backgrounds — per PRD "Color Extraction Rules".
 */
function collectColorCandidates(imageData: ImageData): ColorCandidate[] {
  const { data } = imageData;
  const buckets = new Map<string, { sumR: number; sumG: number; sumB: number; count: number }>();

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha < ALPHA_THRESHOLD) continue;

    const pixel: RgbColor = { r: data[i], g: data[i + 1], b: data[i + 2] };
    if (isNearWhite(pixel) || isNearBlack(pixel)) continue;

    const key = `${quantizeChannel(pixel.r)},${quantizeChannel(pixel.g)},${quantizeChannel(pixel.b)}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.sumR += pixel.r;
      bucket.sumG += pixel.g;
      bucket.sumB += pixel.b;
      bucket.count += 1;
    } else {
      buckets.set(key, { sumR: pixel.r, sumG: pixel.g, sumB: pixel.b, count: 1 });
    }
  }

  const candidates: ColorCandidate[] = [];
  for (const bucket of buckets.values()) {
    const rgb: RgbColor = {
      r: bucket.sumR / bucket.count,
      g: bucket.sumG / bucket.count,
      b: bucket.sumB / bucket.count,
    };
    candidates.push({ rgb, count: bucket.count, saturationScore: saturation(rgb) });
  }

  // Favor colors that are both frequent AND saturated, so a large flat
  // near-neutral background bucket doesn't win over a smaller, punchier logo color.
  candidates.sort((a, b) => {
    const scoreA = a.count * (0.4 + a.saturationScore);
    const scoreB = b.count * (0.4 + b.saturationScore);
    return scoreB - scoreA;
  });

  return candidates;
}

/** Greedily selects up to `max` candidates that are visually distinct from one another. */
function selectDistinctColors(candidates: ColorCandidate[], max: number): RgbColor[] {
  const selected: RgbColor[] = [];
  for (const candidate of candidates) {
    if (selected.length >= max) break;
    const isDistinct = selected.every((c) => colorDistance(c, candidate.rgb) >= MIN_COLOR_DISTANCE);
    if (isDistinct) selected.push(candidate.rgb);
  }
  return selected;
}

// ---------------------------------------------------------------------------
// Palette + recommendation synthesis
// ---------------------------------------------------------------------------

function synthesizeAccent(primaryHex: string): string {
  return rotateHue(primaryHex, 35);
}

function buildBalancedPalette(distinctColors: RgbColor[]): BrandColors {
  if (distinctColors.length === 0) {
    return { ...DEFAULT_BRAND_COLORS };
  }

  const primary = rgbToHex(distinctColors[0]);
  const secondary = distinctColors[1] ? rgbToHex(distinctColors[1]) : darken(primary, 0.3);
  const accent = distinctColors[2] ? rgbToHex(distinctColors[2]) : synthesizeAccent(primary);

  // Neutral background is intentionally synthesized (not extracted) — real
  // backgrounds were excluded above — as a very light, professionally
  // curated tint of the primary color, per "generate balanced palette".
  const neutral = lighten(primary, 0.94);

  const text = contrastRatio("#1A1A1A", neutral) >= contrastRatio("#FFFFFF", neutral) ? "#1A1A1A" : "#FFFFFF";

  const qrCandidates = [primary, secondary, text];
  const qr =
    qrCandidates.find((candidate) => contrastRatio(candidate, neutral) >= 7) ??
    qrCandidates.find((candidate) => contrastRatio(candidate, neutral) >= 4.5) ??
    text;

  const border = lighten(secondary, 0.75);

  return { primary, secondary, accent, neutral, text, qr, border };
}

/**
 * Maps a recommended typography style to a real template id from the
 * `constants/templates.ts` catalog (the single source of truth `TemplateRenderer`
 * and `TemplateGrid` actually render). This previously pointed at
 * `types/template.ts` `TemplateCategory` values (e.g. "luxury-frame",
 * "modern-editorial") that don't correspond to any category *or* template id
 * in the real catalog, so `getTemplateById(recommendedTemplateId)` would have
 * silently resolved to `undefined` everywhere this recommendation was used.
 */
const TYPOGRAPHY_TEMPLATE_MAP: Record<TypographyStyle, Template["id"]> = {
  luxury: "treatment-spa-luxury",
  editorial: "poster-editorial-statement",
  modern: "display-modern-square",
  minimal: "counter-minimal-stand",
  medical: "treatment-clinical-clean",
  soft: "aftercare-gentle-card",
  elegant: "appointment-elegant-note",
};

/**
 * Rule-based typography recommendation from the dominant brand color's
 * hue/saturation/lightness — a lightweight heuristic, not machine learning,
 * that keeps this feature dependency-free and instant.
 */
function recommendTypography(primaryHex: string): TypographyStyle {
  const rgb = hexToRgb(primaryHex);
  if (!rgb) return "modern";
  const { h, s, l } = rgbToHsl(rgb);

  if (s < 0.12) return "minimal";
  if (h >= 25 && h <= 50 && l < 0.55) return "luxury";
  if (h >= 170 && h <= 230 && s < 0.55) return "medical";
  if (l > 0.72 && s < 0.45) return "soft";
  if (h >= 280 && h <= 345) return "elegant";
  if (s > 0.55 && l >= 0.3 && l <= 0.62) return "modern";
  return "editorial";
}

function buildNotes(colors: BrandColors, typography: TypographyStyle, hadEnoughColors: boolean): string[] {
  const notes: string[] = [];

  if (!hadEnoughColors) {
    notes.push("Your logo has a limited color range, so a complementary secondary and accent were generated.");
  }

  notes.push(`This palette pairs well with ${typography} typography.`);
  const recommendedTemplate = getTemplateById(TYPOGRAPHY_TEMPLATE_MAP[typography]);
  if (recommendedTemplate) {
    notes.push(`"${recommendedTemplate.name}" tends to complement this style.`);
  }

  if (!meetsQrReliabilityBar(colors)) {
    notes.push("Consider a darker QR foreground color for the most reliable scans.");
  }

  return notes;
}

function meetsQrReliabilityBar(colors: BrandColors): boolean {
  return contrastRatio(colors.qr, colors.neutral) >= 4.5;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Runs the full extraction pipeline against already-decoded pixel data. Pure/synchronous. */
export function analyzeImageData(imageData: ImageData): BrandRecommendation {
  const cacheKey = hashImageData(imageData);
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const candidates = collectColorCandidates(imageData);
  const distinctColors = selectDistinctColors(candidates, 3);
  const colors = buildBalancedPalette(distinctColors);
  const typography = recommendTypography(colors.primary);

  const result: BrandRecommendation = {
    colors,
    typography,
    recommendedTemplateId: TYPOGRAPHY_TEMPLATE_MAP[typography],
    notes: buildNotes(colors, typography, distinctColors.length >= 2),
  };

  cacheSet(cacheKey, result);
  return result;
}

/** Runs the full extraction pipeline against a decoded image element/bitmap. Browser-only. */
export function analyzeBrandImage(source: BrandImageSource): BrandRecommendation {
  const imageData = imageSourceToImageData(source);
  return analyzeImageData(imageData);
}

/** Convenience wrapper: decodes a logo File/Blob and runs the full extraction pipeline. Browser-only. */
export async function analyzeLogoFile(file: File | Blob): Promise<BrandRecommendation> {
  const source = await loadImageSource(file);
  return analyzeBrandImage(source);
}
