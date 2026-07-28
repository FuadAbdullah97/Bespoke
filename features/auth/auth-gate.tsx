"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { FolderHeart, Image as ImageIcon, Lock, Palette, Sparkles, UploadCloud } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AuthModal, type AuthModalTab } from "@/features/auth/auth-modal";

interface GateBenefit {
  icon: LucideIcon;
  label: string;
}

const DEFAULT_BENEFITS: GateBenefit[] = [
  { icon: Palette, label: "Brand color matching" },
  { icon: UploadCloud, label: "Upload your logo" },
  { icon: ImageIcon, label: "Import a logo from a URL" },
  { icon: FolderHeart, label: "Save designs" },
];

export interface AuthGateProps {
  title?: string;
  description?: string;
  benefits?: GateBenefit[];
  onAuthenticated?: () => void;
  className?: string;
}

/**
 * Inline call-to-action shown in place of a gated feature (e.g. Brand
 * Personalization) for anonymous users. Never interrupts the free workflow —
 * it only appears when the user reaches a feature that requires an account.
 */
export function AuthGate({
  title = "Create a free account to personalize your brand",
  description = "Anonymous designs always look great. Sign up to add your logo, brand colors, and save your work.",
  benefits = DEFAULT_BENEFITS,
  onAuthenticated,
  className,
}: AuthGateProps) {
  const [modalTab, setModalTab] = useState<AuthModalTab | null>(null);

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-background-secondary px-6 py-8 text-center",
        className,
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-secondary">
        <Lock className="size-4.5 text-foreground-secondary" aria-hidden="true" />
      </div>

      <div className="flex max-w-sm flex-col gap-1.5">
        <p className="text-base font-medium text-foreground">{title}</p>
        <p className="text-sm text-foreground-secondary">{description}</p>
      </div>

      <ul className="flex flex-col gap-1.5 text-left">
        {benefits.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2 text-sm text-foreground-secondary">
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" onClick={() => setModalTab("sign-up")}>
          Create Free Account
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setModalTab("sign-in")}>
          Sign In
        </Button>
      </div>

      <AuthModal
        open={modalTab !== null}
        onOpenChange={(open) => setModalTab(open ? modalTab : null)}
        defaultTab={modalTab ?? "sign-up"}
        onSuccess={onAuthenticated}
      />
    </div>
  );
}
