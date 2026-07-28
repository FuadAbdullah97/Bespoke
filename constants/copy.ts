/**
 * Centralized marketing and product copy.
 *
 * Source of truth: PRD.md — hero, benefits, template gallery, "how it
 * works", feature highlights, headline library, and FAQ sections. Keeping
 * copy here (rather than scattered through JSX) makes it easy to review tone
 * and consistency, and to reuse the same lines across landing, generator,
 * and empty-state surfaces.
 */
import type { LucideIcon } from "lucide-react";
import {
  Download,
  Fingerprint,
  Gauge,
  Palette,
  QrCode,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";

export const HERO_COPY = {
  eyebrow: "Google Review QR Code Generator for Salons & Clinics",
  headline: "Turn Every Client Visit into 5-Star Google Reviews.",
  description:
    "Design luxury, print-ready Google Review QR code cards, stands, and displays for your salon, MedSpa, or clinic in seconds. Elevate your reception desk and grow your local search reputation.",
  primaryCta: "Create Free Review Card",
  secondaryCta: "Explore Templates",
} as const;

export interface Benefit {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const BENEFITS: Benefit[] = [
  {
    icon: QrCode,
    title: "Collect More 5-Star Google Reviews",
    description: "Place scannable QR stationery at checkout so clients leave glowing reviews before walking out.",
  },
  {
    icon: Palette,
    title: "100% Match Your Brand Identity",
    description: "Seamlessly integrate your logo, brand colors, and typography for bespoke stationery.",
  },
  {
    icon: Gauge,
    title: "Instant 300 DPI Print Exports",
    description: "Download high-resolution, print-optimized PDFs, PNGs, and SVGs ready for professional printing.",
  },
  {
    icon: Wand2,
    title: "No Account or Design Skills Needed",
    description: "Simply paste your Google Business review link, pick a template, and download in under 60 seconds.",
  },
  {
    icon: Sparkles,
    title: "Tailored for Salons, Spas & Clinics",
    description: "Curated editorial stationery designed specifically for PMU artists, MedSpas, and cosmetic practices.",
  },
];

export interface HowItWorksStep {
  step: number;
  title: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  { step: 1, title: "Paste Google Review Link" },
  { step: 2, title: "Choose Stationery Template" },
  { step: 3, title: "Customize Brand & Copy" },
  { step: 4, title: "Download & Print Instantly" },
];

export interface FeatureHighlight {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const FEATURE_HIGHLIGHTS: FeatureHighlight[] = [
  {
    icon: Sparkles,
    title: "Curated Editorial Designs",
    description: "A luxury stationery catalog created for high-end aesthetic environments.",
  },
  {
    icon: Fingerprint,
    title: "Smart Brand Matching",
    description: "Upload your logo to automatically extract brand colors and fonts.",
  },
  {
    icon: Download,
    title: "Professional Print Formats",
    description: "Export print-ready PDF, vector SVG, and ultra HD PNG files.",
  },
  {
    icon: ShieldCheck,
    title: "100% Free Forever Tier",
    description: "Generate and download unlimited review cards with zero watermark.",
  },
];

/**
 * Headline library for review-card templates. Every entry should feel
 * elegant and restrained — never overly excited or exclamation-heavy.
 */
export const HEADLINE_LIBRARY: string[] = [
  "Leave Us A Review",
  "Share Your Experience",
  "Loved Your Visit?",
  "Tell Us How We Did",
  "Your Review Means Everything",
  "Help Others Discover Us",
  "Thank You For Choosing Us",
  "Enjoyed Your Appointment?",
];

/** Supporting body copy for review-card templates. Keep concise. */
export const SUPPORTING_TEXT_LIBRARY: string[] = [
  "Simply scan the QR code to leave your Google Review.",
  "Your feedback helps our business continue growing.",
  "Thank you for supporting our small business.",
  "Every review helps future clients make informed decisions.",
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is Bespoke and how does it help my business?",
    answer:
      "Bespoke is a specialized Google Review card generator built for beauty and wellness businesses. It helps salons, MedSpas, PMU artists, and clinics collect 3x more 5-star Google reviews by creating luxury, print-ready QR stationery for reception desks and checkout counters.",
  },
  {
    question: "Is Bespoke free to use?",
    answer:
      "Yes! You can create, customize, and download unlimited print-ready Google Review cards completely free without any credit card or subscription.",
  },
  {
    question: "How do I connect my Google Business Review link?",
    answer:
      "Simply paste your Google Business Profile review link into the generator. Bespoke automatically creates an error-corrected, scannable QR code embedded directly into your chosen design.",
  },
  {
    question: "Can I upload my business logo and brand colors?",
    answer:
      "Yes. You can upload your studio logo and select custom brand colors so your QR cards perfectly match your clinic's interior design and branding.",
  },
  {
    question: "How do I print my generated QR review cards?",
    answer:
      "Bespoke exports high-resolution 300 DPI PDF, PNG, and SVG files. You can print them directly using your office printer or send the files to a professional print shop for cotton cardstock, acrylic stands, or framed tabletop displays.",
  },
  {
    question: "Do my clients need an app to scan the QR code?",
    answer:
      "No. Clients simply open the camera on any iPhone or Android device, point it at your QR card, and click the instant link to open your Google Review page.",
  },
];

export const FINAL_CTA_COPY = {
  headline: "Start collecting more 5-star Google reviews today.",
  description: "Create your first luxury print-ready review card in under a minute — 100% free.",
  primaryCta: "Create Free Review Card",
} as const;

export const DOWNLOAD_SUCCESS_COPY = {
  headline: "Your Design Is Ready",
  description: "Your file has been downloaded. Here's what you can do next.",
  actions: ["Create Another", "Customize Brand", "Save Design", "View Templates"],
} as const;
