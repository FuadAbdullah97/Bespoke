"use client";

import { Eye } from "lucide-react";

import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { TEMPLATES, getTemplateById } from "@/constants/templates";
import type { BrandColors } from "@/types/brand";

export interface BrandPreviewPanelProps {
  businessName: string;
  logoUrl: string | null;
  colors: BrandColors;
  preferredTemplateId: string | null;
  reviewLink: string;
}

export function BrandPreviewPanel({
  businessName,
  logoUrl,
  colors,
  preferredTemplateId,
  reviewLink,
}: BrandPreviewPanelProps) {
  const template = (preferredTemplateId && getTemplateById(preferredTemplateId)) || TEMPLATES[0];

  return (
    <div className="sticky top-28 flex flex-col gap-3 rounded-lg border border-border bg-card p-5 shadow-soft-xs">
      <div className="flex items-center gap-2">
        <Eye className="size-4 text-foreground-secondary" aria-hidden="true" />
        <h3 className="text-sm font-medium text-foreground">Live Brand Preview</h3>
      </div>

      <div className="overflow-hidden rounded-md bg-background-secondary p-6">
        <TemplateRenderer
          template={template}
          businessName={businessName}
          logoUrl={logoUrl ?? undefined}
          reviewUrl={reviewLink}
          colors={{
            background: colors.neutral,
            textColor: colors.text,
            accentColor: colors.accent,
          }}
          qrOptions={{ fgColor: colors.qr, bgColor: colors.neutral }}
          className="pointer-events-none"
        />
      </div>

      <p className="text-xs text-foreground-muted">
        Shown on &ldquo;{template.name}&rdquo;{preferredTemplateId ? "" : " (default template)"}. Every
        template updates live as you edit your brand.
      </p>
    </div>
  );
}
