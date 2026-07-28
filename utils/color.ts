/**
 * Color math utilities shared by brand analysis, template rendering, and
 * validation. All functions are pure and framework-agnostic.
 */

const HEX_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

/** Validates a `#rgb` or `#rrggbb` hex color string. */
export function isValidHexColor(value: string): boolean {
  return HEX_PATTERN.test(value.trim());
}

function expandShorthandHex(hex: string): string {
  if (hex.length === 4) {
    const [, r, g, b] = hex;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return hex;
}

/** Converts a hex color string to an `{ r, g, b }` triple (0-255 each). Returns null for invalid input. */
export function hexToRgb(hex: string): RgbColor | null {
  const trimmed = hex.trim();
  if (!isValidHexColor(trimmed)) return null;
  const normalized = expandShorthandHex(trimmed);
  const r = Number.parseInt(normalized.slice(1, 3), 16);
  const g = Number.parseInt(normalized.slice(3, 5), 16);
  const b = Number.parseInt(normalized.slice(5, 7), 16);
  return { r, g, b };
}

function clampByte(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)));
}

/** Converts an `{ r, g, b }` triple to a lowercase `#rrggbb` hex string. */
export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (channel: number) => clampByte(channel).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function srgbChannelToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** WCAG relative luminance (0 = black, 1 = white) for an `{ r, g, b }` color. */
export function relativeLuminance(color: RgbColor): number {
  const r = srgbChannelToLinear(color.r);
  const g = srgbChannelToLinear(color.g);
  const b = srgbChannelToLinear(color.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relative luminance for a hex color string. Returns 0 (treated as black) for invalid input. */
export function luminanceFromHex(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  return relativeLuminance(rgb);
}

/**
 * WCAG contrast ratio between two colors, in the range [1, 21].
 * A ratio of at least 4.5 is considered accessible for normal text.
 */
export function contrastRatio(foreground: string, background: string): number {
  const l1 = luminanceFromHex(foreground);
  const l2 = luminanceFromHex(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Returns true when a color's relative luminance indicates a "light" color (contrasts best with dark text). */
export function isLightColor(hex: string, threshold = 0.55): boolean {
  return luminanceFromHex(hex) > threshold;
}

/** Picks black or white — whichever yields a higher contrast ratio against the given background. */
export function getReadableTextColor(backgroundHex: string): "#000000" | "#FFFFFF" {
  const blackContrast = contrastRatio("#000000", backgroundHex);
  const whiteContrast = contrastRatio("#FFFFFF", backgroundHex);
  return blackContrast >= whiteContrast ? "#000000" : "#FFFFFF";
}

/** Returns true when a color is accessible (>= WCAG AA ratio of 4.5) against the given background. */
export function meetsAccessibleContrast(
  foreground: string,
  background: string,
  minimumRatio = 4.5,
): boolean {
  return contrastRatio(foreground, background) >= minimumRatio;
}

/** True when a color is close to pure white — used to ignore near-white logo backgrounds during extraction. */
export function isNearWhite(color: RgbColor, threshold = 245): boolean {
  return color.r >= threshold && color.g >= threshold && color.b >= threshold;
}

/** True when a color is close to pure black — used to ignore near-black logo backgrounds during extraction. */
export function isNearBlack(color: RgbColor, threshold = 15): boolean {
  return color.r <= threshold && color.g <= threshold && color.b <= threshold;
}

/** Simple saturation measure (0-1, HSL-style) used to rank candidate brand colors. */
export function saturation({ r, g, b }: RgbColor): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const lightness = (max + min) / 2;
  if (max === min) return 0;
  const delta = max - min;
  return lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
}

/** Blends two hex colors by `amount` (0 = all `from`, 1 = all `to`). */
export function mixHexColors(from: string, to: string, amount: number): string {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  if (!a || !b) return from;
  const t = Math.min(1, Math.max(0, amount));
  return rgbToHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

/** Lightens a hex color toward white by `amount` (0-1). */
export function lighten(hex: string, amount: number): string {
  return mixHexColors(hex, "#FFFFFF", amount);
}

/** Darkens a hex color toward black by `amount` (0-1). */
export function darken(hex: string, amount: number): string {
  return mixHexColors(hex, "#000000", amount);
}

export interface HslColor {
  h: number; // 0-360
  s: number; // 0-1
  l: number; // 0-1
}

/** Converts an `{ r, g, b }` (0-255) color to `{ h, s, l }` (h in degrees, s/l in 0-1). */
export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;
  const max = Math.max(rNorm, gNorm, bNorm);
  const min = Math.min(rNorm, gNorm, bNorm);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l };
  }

  const delta = max - min;
  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

  let h: number;
  switch (max) {
    case rNorm:
      h = ((gNorm - bNorm) / delta) % 6;
      break;
    case gNorm:
      h = (bNorm - rNorm) / delta + 2;
      break;
    default:
      h = (rNorm - gNorm) / delta + 4;
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;

  return { h, s, l };
}

function hueToRgbChannel(p: number, q: number, t: number): number {
  let tNorm = t;
  if (tNorm < 0) tNorm += 1;
  if (tNorm > 1) tNorm -= 1;
  if (tNorm < 1 / 6) return p + (q - p) * 6 * tNorm;
  if (tNorm < 1 / 2) return q;
  if (tNorm < 2 / 3) return p + (q - p) * (2 / 3 - tNorm) * 6;
  return p;
}

/** Converts an `{ h, s, l }` color back to `{ r, g, b }` (0-255 each). */
export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  if (s === 0) {
    const gray = clampByte(l * 255);
    return { r: gray, g: gray, b: gray };
  }
  const hNorm = ((h % 360) + 360) % 360 / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: clampByte(hueToRgbChannel(p, q, hNorm + 1 / 3) * 255),
    g: clampByte(hueToRgbChannel(p, q, hNorm) * 255),
    b: clampByte(hueToRgbChannel(p, q, hNorm - 1 / 3) * 255),
  };
}

/** Rotates a hex color's hue by `degrees` while preserving saturation/lightness. Useful for synthesizing accent colors. */
export function rotateHue(hex: string, degrees: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const hsl = rgbToHsl(rgb);
  return rgbToHex(hslToRgb({ ...hsl, h: hsl.h + degrees }));
}
