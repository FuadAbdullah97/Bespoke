import type { LucideIcon } from "lucide-react";
import { FolderKanban, Home, Images, Palette, Settings, Sparkles } from "lucide-react";

/**
 * Primary application navigation.
 *
 * Per the PRD, navigation must remain minimal and intentional — only these
 * six items should ever appear in the primary navigation. Do not add items
 * here for features that can live inside an existing page.
 */
export interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export const PRIMARY_NAVIGATION: NavigationItem[] = [
  {
    label: "Home",
    href: "/dashboard",
    icon: Home,
    description: "Your dashboard and quick actions.",
  },
  {
    label: "Templates",
    href: "/templates",
    icon: Images,
    description: "Browse premium, ready-to-use designs.",
  },
  {
    label: "My Designs",
    href: "/designs",
    icon: FolderKanban,
    description: "Saved, in-progress, and downloaded designs.",
  },
  {
    label: "Resources",
    href: "/resources",
    icon: Sparkles,
    description: "Guides and help for getting the most out of Bespoke.",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Account, billing, and preferences.",
  },
] as const;

/**
 * Planned navigation items that are not yet production-ready.
 *
 * Per the PRD, these must remain fully hidden from the UI until implemented —
 * they must never render as disabled placeholders. This list exists purely
 * for internal roadmap tracking.
 */
export const FUTURE_NAVIGATION_LABELS = [
  "Brand Studio",
  "Analytics",
  "Team Workspace",
  "AI Assistant",
  "Review Campaigns",
  "Automation",
  "Integrations",
  "Referral Program",
  "Admin",
] as const;

/** Minimal in-app footer links. No marketing content belongs here. */
export const FOOTER_LINKS = [
  { label: "About", href: "/about" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Contact", href: "/contact" },
] as const;

export const MARKETING_NAVIGATION = [
  { label: "Templates", href: "/templates" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Features", href: "/#features" },
  { label: "FAQ", href: "/#faq" },
] as const;
