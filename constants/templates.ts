/**
 * Premium template catalog for Bespoke.
 *
 * Curated for beauty professionals: medspas, PMU artists, clinics, and studios.
 * Visual language: editorial stationery — restrained palettes, hairline frames,
 * diamond ornaments, and print-ready contrast. Not a generic QR marketplace look.
 */

export type TemplateCategory =
  | "reception"
  | "counter"
  | "waiting"
  | "treatment"
  | "window"
  | "business-card"
  | "aftercare"
  | "appointment"
  | "poster"
  | "display";

export type TemplateStyle =
  | "minimal"
  | "luxury"
  | "editorial"
  | "modern"
  | "medical"
  | "soft"
  | "elegant";

export type TemplateOrientation = "portrait" | "landscape" | "square";

export type TemplateBorderStyle = "none" | "thin" | "double" | "elegant";

export type TemplateQrPosition = "center" | "bottom" | "right";

export type TemplateLogoPosition = "top" | "top-left" | "none";

export type TemplatePadding = "compact" | "comfortable" | "spacious";

export interface TemplateSize {
  widthIn: number;
  heightIn: number;
}

export interface TemplateLayout {
  background: string;
  textColor: string;
  accentColor: string;
  borderStyle: TemplateBorderStyle;
  qrPosition: TemplateQrPosition;
  logoPosition: TemplateLogoPosition;
  showBusinessName: boolean;
  showHeadline: boolean;
  showSupporting: boolean;
  showCta: boolean;
  padding: TemplatePadding;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  recommendedUse: string;
  printRecommendation: string;
  category: TemplateCategory;
  style: TemplateStyle;
  orientation: TemplateOrientation;
  size: TemplateSize;
  isPremium: boolean;
  defaultHeadline: string;
  defaultSupporting: string;
  layout: TemplateLayout;
}

export const TEMPLATE_CATEGORIES: ReadonlyArray<{
  value: TemplateCategory;
  label: string;
}> = [
  { value: "reception", label: "Reception Desk" },
  { value: "counter", label: "Counter Stand" },
  { value: "waiting", label: "Waiting Area" },
  { value: "treatment", label: "Treatment Room" },
  { value: "window", label: "Window Display" },
  { value: "business-card", label: "Business Card" },
  { value: "aftercare", label: "Aftercare Card" },
  { value: "appointment", label: "Appointment Card" },
  { value: "poster", label: "Poster" },
  { value: "display", label: "Display Card" },
];

export const TEMPLATE_STYLES: ReadonlyArray<{
  value: TemplateStyle;
  label: string;
}> = [
  { value: "minimal", label: "Minimal" },
  { value: "luxury", label: "Luxury" },
  { value: "editorial", label: "Editorial" },
  { value: "modern", label: "Modern" },
  { value: "medical", label: "Medical" },
  { value: "soft", label: "Soft" },
  { value: "elegant", label: "Elegant" },
];

export const DEFAULT_PREVIEW_BUSINESS_NAME = "Maison Belle";
export const DEFAULT_PREVIEW_REVIEW_URL = "https://g.page/r/maison-belle/review";
export const DEFAULT_CTA_TEXT = "Scan to review";

export const TEMPLATES: Template[] = [
  {
    id: "reception-heirloom-frame",
    name: "Ivory Atelier",
    description:
      "Warm ivory stationery with a double brass hairline — quiet luxury for the front desk.",
    recommendedUse: "Reception desks where first impressions matter.",
    printRecommendation: "5×7 in. 120lb soft-touch cardstock, matte.",
    category: "reception",
    style: "elegant",
    orientation: "portrait",
    size: { widthIn: 5, heightIn: 7 },
    isPremium: false,
    defaultHeadline: "How was your visit?",
    defaultSupporting: "A short review helps others discover our studio.",
    layout: {
      background: "#F6F1E8",
      textColor: "#1C1917",
      accentColor: "#A8926A",
      borderStyle: "double",
      qrPosition: "bottom",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "comfortable",
    },
  },
  {
    id: "reception-noir-editorial",
    name: "Noir Couture",
    description: "Deep espresso field with champagne accents — editorial and unmistakably premium.",
    recommendedUse: "Upscale salons and medspas with a bold reception presence.",
    printRecommendation: "5×7 in. matte black stock; optional gold foil on accents.",
    category: "reception",
    style: "editorial",
    orientation: "portrait",
    size: { widthIn: 5, heightIn: 7 },
    isPremium: true,
    defaultHeadline: "Share your experience",
    defaultSupporting: "Your words help future guests choose with confidence.",
    layout: {
      background: "#14110F",
      textColor: "#F3EDE4",
      accentColor: "#C4A574",
      borderStyle: "elegant",
      qrPosition: "center",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "spacious",
    },
  },
  {
    id: "counter-minimal-stand",
    name: "Linen Quiet",
    description: "Near-white linen field, charcoal type, no border — pure restraint at checkout.",
    recommendedUse: "Counters, registers, and slim acrylic stands.",
    printRecommendation: "4×6 in. uncoated linen stock, 100lb+.",
    category: "counter",
    style: "minimal",
    orientation: "portrait",
    size: { widthIn: 4, heightIn: 6 },
    isPremium: false,
    defaultHeadline: "Leave a review",
    defaultSupporting: "Scan when you have a moment — it takes thirty seconds.",
    layout: {
      background: "#FAFAF7",
      textColor: "#1A1A1A",
      accentColor: "#6B6560",
      borderStyle: "none",
      qrPosition: "bottom",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "spacious",
    },
  },
  {
    id: "counter-folded-tent",
    name: "Champagne Tent",
    description: "Landscape tent with warm blush champagne tones and a side QR for dual-facing desks.",
    recommendedUse: "Folded tent cards on boutique check-in counters.",
    printRecommendation: "6×4 in. heavy stock, score and fold at center.",
    category: "counter",
    style: "luxury",
    orientation: "landscape",
    size: { widthIn: 6, heightIn: 4 },
    isPremium: true,
    defaultHeadline: "Thank you for visiting",
    defaultSupporting: "We would love to hear how we did.",
    layout: {
      background: "#F2E9E2",
      textColor: "#2A2420",
      accentColor: "#B08A78",
      borderStyle: "thin",
      qrPosition: "right",
      logoPosition: "top-left",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "comfortable",
    },
  },
  {
    id: "waiting-soft-panel",
    name: "Sage Lounge",
    description: "Soft sage mist and olive accents — calm enough for a waiting lounge.",
    recommendedUse: "Waiting rooms and relaxation lounges.",
    printRecommendation: "8×10 in. matte poster in a slim frame.",
    category: "waiting",
    style: "soft",
    orientation: "portrait",
    size: { widthIn: 8, heightIn: 10 },
    isPremium: false,
    defaultHeadline: "Enjoyed your appointment?",
    defaultSupporting: "A brief review helps others find their way to us.",
    layout: {
      background: "#E9EDE6",
      textColor: "#243028",
      accentColor: "#6F7F68",
      borderStyle: "thin",
      qrPosition: "bottom",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "spacious",
    },
  },
  {
    id: "treatment-clinical-clean",
    name: "Porcelain Clinic",
    description: "Cool porcelain white with slate accents — clinical luxury for treatment suites.",
    recommendedUse: "Medspas, dermatology, and treatment rooms.",
    printRecommendation: "5×7 in. smooth uncoated white stock.",
    category: "treatment",
    style: "medical",
    orientation: "portrait",
    size: { widthIn: 5, heightIn: 7 },
    isPremium: false,
    defaultHeadline: "Tell us how we did",
    defaultSupporting: "Your feedback shapes every guest’s experience.",
    layout: {
      background: "#F8FAFB",
      textColor: "#1E252B",
      accentColor: "#4A5A68",
      borderStyle: "thin",
      qrPosition: "bottom",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "comfortable",
    },
  },
  {
    id: "treatment-spa-luxury",
    name: "Spa Sanctuary",
    description: "Square spa composition in blush stone with elegant corner brackets.",
    recommendedUse: "High-end spa treatment rooms and consultation desks.",
    printRecommendation: "6×6 in. soft-touch laminate square.",
    category: "treatment",
    style: "luxury",
    orientation: "square",
    size: { widthIn: 6, heightIn: 6 },
    isPremium: true,
    defaultHeadline: "Grateful you chose us",
    defaultSupporting: "When you are ready, scan to leave a thoughtful review.",
    layout: {
      background: "#F4EBE5",
      textColor: "#2C2623",
      accentColor: "#A87F6C",
      borderStyle: "elegant",
      qrPosition: "center",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "comfortable",
    },
  },
  {
    id: "window-statement-cling",
    name: "Obsidian Window",
    description: "High-contrast dark display built to read from across the room.",
    recommendedUse: "Storefront windows and entryway stands.",
    printRecommendation: "8.5×11 in. cling vinyl or framed poster.",
    category: "window",
    style: "modern",
    orientation: "portrait",
    size: { widthIn: 8.5, heightIn: 11 },
    isPremium: true,
    defaultHeadline: "Help others discover us",
    defaultSupporting: "Scan to leave a Google review in seconds.",
    layout: {
      background: "#0F0E0D",
      textColor: "#F2EDE6",
      accentColor: "#C9B089",
      borderStyle: "thin",
      qrPosition: "center",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "spacious",
    },
  },
  {
    id: "business-card-minimal",
    name: "Pocket Ivory",
    description: "Compact ivory card with a side QR — made for handbags and checkout trays.",
    recommendedUse: "Handouts at checkout and front-desk giveaways.",
    printRecommendation: "3.5×2 in. 16pt cotton or soft-touch stock.",
    category: "business-card",
    style: "minimal",
    orientation: "landscape",
    size: { widthIn: 3.5, heightIn: 2 },
    isPremium: false,
    defaultHeadline: "Review us",
    defaultSupporting: "Scan to share your experience.",
    layout: {
      background: "#F7F3EC",
      textColor: "#1A1A1A",
      accentColor: "#8A8075",
      borderStyle: "thin",
      qrPosition: "right",
      logoPosition: "top-left",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: false,
      showCta: false,
      padding: "compact",
    },
  },
  {
    id: "business-card-gilded",
    name: "Velvet Gold",
    description: "Near-black card with champagne hairline — pocket luxury for private studios.",
    recommendedUse: "Luxury salons and personal brands.",
    printRecommendation: "3.5×2 in. suede or soft-touch with foil accent.",
    category: "business-card",
    style: "luxury",
    orientation: "landscape",
    size: { widthIn: 3.5, heightIn: 2 },
    isPremium: true,
    defaultHeadline: "Share your visit",
    defaultSupporting: "Your review means everything.",
    layout: {
      background: "#12100E",
      textColor: "#F4EFE6",
      accentColor: "#C4A574",
      borderStyle: "thin",
      qrPosition: "right",
      logoPosition: "top-left",
      showBusinessName: true,
      showHeadline: false,
      showSupporting: true,
      showCta: false,
      padding: "compact",
    },
  },
  {
    id: "aftercare-gentle-card",
    name: "Dawn Aftercare",
    description: "Soft dawn peach tones for the quiet moment after treatment.",
    recommendedUse: "Bundled with aftercare instructions.",
    printRecommendation: "4×6 in. matte cardstock for takeaway bags.",
    category: "aftercare",
    style: "soft",
    orientation: "portrait",
    size: { widthIn: 4, heightIn: 6 },
    isPremium: false,
    defaultHeadline: "How are your results?",
    defaultSupporting: "When you feel ready, scan to share your experience.",
    layout: {
      background: "#F7EDE7",
      textColor: "#2E2825",
      accentColor: "#C4A39A",
      borderStyle: "thin",
      qrPosition: "bottom",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "comfortable",
    },
  },
  {
    id: "appointment-elegant-note",
    name: "Appointment Note",
    description: "Refined landscape card that pairs the next visit with a gentle review ask.",
    recommendedUse: "Handed at checkout with the next appointment.",
    printRecommendation: "6×4 in. cardstock; wallet-fold optional.",
    category: "appointment",
    style: "elegant",
    orientation: "landscape",
    size: { widthIn: 6, heightIn: 4 },
    isPremium: false,
    defaultHeadline: "Until next time",
    defaultSupporting: "Scan below to leave a quick review before your next visit.",
    layout: {
      background: "#F5F0E8",
      textColor: "#1F1B18",
      accentColor: "#9C7E6A",
      borderStyle: "double",
      qrPosition: "right",
      logoPosition: "top-left",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "comfortable",
    },
  },
  {
    id: "poster-editorial-statement",
    name: "Gallery Wall",
    description: "Museum-scale editorial poster with oversized serif type and centered QR.",
    recommendedUse: "Lobby walls and large retail displays.",
    printRecommendation: "11×17 in. poster stock in a slim black frame.",
    category: "poster",
    style: "editorial",
    orientation: "portrait",
    size: { widthIn: 11, heightIn: 17 },
    isPremium: true,
    defaultHeadline: "Your voice helps others choose",
    defaultSupporting: "Leave a Google review — it takes less than a minute.",
    layout: {
      background: "#F8F5EF",
      textColor: "#171412",
      accentColor: "#171412",
      borderStyle: "none",
      qrPosition: "center",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "spacious",
    },
  },
  {
    id: "display-modern-square",
    name: "Stone Square",
    description: "Balanced stone-gray square for tabletop acrylic frames.",
    recommendedUse: "Table displays and shared community boards.",
    printRecommendation: "8×8 in. square matte stock.",
    category: "display",
    style: "modern",
    orientation: "square",
    size: { widthIn: 8, heightIn: 8 },
    isPremium: false,
    defaultHeadline: "We value your words",
    defaultSupporting: "Scan to leave a review when you have a moment.",
    layout: {
      background: "#EEEEEA",
      textColor: "#1C1C1A",
      accentColor: "#5C5F66",
      borderStyle: "thin",
      qrPosition: "bottom",
      logoPosition: "top",
      showBusinessName: true,
      showHeadline: true,
      showSupporting: true,
      showCta: true,
      padding: "comfortable",
    },
  },
];

export function getTemplateById(id: string): Template | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

export function getTemplatesByCategory(category: TemplateCategory): Template[] {
  return TEMPLATES.filter((template) => template.category === category);
}

export const FREE_TEMPLATES: Template[] = TEMPLATES.filter((template) => !template.isPremium);
export const PREMIUM_TEMPLATES: Template[] = TEMPLATES.filter((template) => template.isPremium);
