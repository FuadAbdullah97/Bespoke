"use client";

import { AuthGate } from "@/features/auth/auth-gate";
import { LogoUploader } from "@/features/generator/logo-uploader";
import { BrandColorEditor } from "@/features/generator/brand-color-editor";

export interface BrandPersonalizationSectionProps {
  isAuthenticated: boolean;
  userId: string | null;
}

/**
 * Gated section: anonymous users see an explanation of what an account
 * unlocks; authenticated users get the real logo + color controls. Per the
 * PRD, this gate must never interrupt the free workflow — it only appears
 * here, inline, where personalization is actually requested.
 */
export function BrandPersonalizationSection({
  isAuthenticated,
  userId,
}: BrandPersonalizationSectionProps) {
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">Brand Personalization</p>
        <AuthGate />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm font-medium text-foreground">Brand Personalization</p>
      <LogoUploader userId={userId} />
      <BrandColorEditor />
    </div>
  );
}
