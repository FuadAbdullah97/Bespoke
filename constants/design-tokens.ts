/**
 * Centralized design tokens for Bespoke.
 *
 * These mirror the CSS custom properties defined in `styles/globals.css` and
 * exist so non-CSS contexts (JS-driven animation, canvas/export rendering,
 * chart configuration, inline style calculations, etc.) can reference the
 * exact same values instead of hardcoding magic numbers.
 *
 * Source of truth: PRD.md — "PART 02 — PRODUCT DESIGN SYSTEM & USER
 * EXPERIENCE SPECIFICATION".
 */

/** 8pt spacing scale, in pixels. No arbitrary spacing values should exist outside of this scale. */
export const SPACING = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
  32: 128,
} as const;

export type SpacingKey = keyof typeof SPACING;

/** Border radius system, in pixels. */
export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export type RadiusKey = keyof typeof RADIUS;

/** Animation durations, in milliseconds. Nothing in the product should animate longer than `max`. */
export const DURATION = {
  fast: 120,
  normal: 180,
  slow: 250,
  max: 300,
} as const;

export type DurationKey = keyof typeof DURATION;

/** Standard easing curve used across the product for a smooth, non-bouncy feel. */
export const EASING = {
  standard: "cubic-bezier(0.4, 0, 0.2, 1)",
  out: "cubic-bezier(0, 0, 0.2, 1)",
  in: "cubic-bezier(0.4, 0, 1, 1)",
} as const;

/** Font family stacks. Inter for UI/body copy, Cormorant Garamond for editorial headings. */
export const FONT_FAMILY = {
  sans: "var(--font-sans)",
  serif: "var(--font-serif)",
} as const;

/** Type scale, in pixels, from the PRD "Font Scale" specification. */
export const FONT_SIZE = {
  display: 64,
  hero: 48,
  sectionHeading: 36,
  pageHeading: 30,
  cardHeading: 24,
  subheading: 20,
  bodyLarge: 18,
  body: 16,
  small: 14,
  caption: 12,
} as const;

export type FontSizeKey = keyof typeof FONT_SIZE;

/** Font weights. Hierarchy should primarily come from spacing and size, not heavy weight usage. */
export const FONT_WEIGHT = {
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

export type FontWeightKey = keyof typeof FONT_WEIGHT;

/** Maximum content widths for major layout contexts. */
export const CONTAINER_WIDTH = {
  landing: 1280,
  app: 1440,
  sectionMax: 960,
  sectionMin: 720,
  readingWidthCh: 70,
} as const;

/** Layered, barely-there soft shadows. Never heavy blur, never dark. */
export const SHADOW = {
  xs: "var(--shadow-soft-xs)",
  sm: "var(--shadow-soft-sm)",
  md: "var(--shadow-soft-md)",
  lg: "var(--shadow-soft-lg)",
  xl: "var(--shadow-soft-xl)",
} as const;

export type ShadowKey = keyof typeof SHADOW;

/** Semantic color roles. Values resolve through CSS variables so the app stays light-mode-only and themeable. */
export const COLOR = {
  background: "var(--background)",
  backgroundSecondary: "var(--background-secondary)",
  surface: "var(--surface)",
  foreground: "var(--foreground)",
  foregroundSecondary: "var(--foreground-secondary)",
  foregroundMuted: "var(--foreground-muted)",
  border: "var(--border)",
  card: "var(--card)",
  cardForeground: "var(--card-foreground)",
  popover: "var(--popover)",
  popoverForeground: "var(--popover-foreground)",
  primary: "var(--primary)",
  primaryForeground: "var(--primary-foreground)",
  primaryHover: "var(--primary-hover)",
  primaryActive: "var(--primary-active)",
  secondary: "var(--secondary)",
  secondaryForeground: "var(--secondary-foreground)",
  secondaryHover: "var(--secondary-hover)",
  muted: "var(--muted)",
  mutedForeground: "var(--muted-foreground)",
  accent: "var(--accent)",
  accentForeground: "var(--accent-foreground)",
  destructive: "var(--destructive)",
  destructiveForeground: "var(--destructive-foreground)",
  destructiveHover: "var(--destructive-hover)",
  success: "var(--success)",
  successForeground: "var(--success-foreground)",
  successHover: "var(--success-hover)",
  input: "var(--input)",
  ring: "var(--ring)",
} as const;

export type ColorKey = keyof typeof COLOR;

export const DESIGN_TOKENS = {
  spacing: SPACING,
  radius: RADIUS,
  duration: DURATION,
  easing: EASING,
  fontFamily: FONT_FAMILY,
  fontSize: FONT_SIZE,
  fontWeight: FONT_WEIGHT,
  containerWidth: CONTAINER_WIDTH,
  shadow: SHADOW,
  color: COLOR,
} as const;
