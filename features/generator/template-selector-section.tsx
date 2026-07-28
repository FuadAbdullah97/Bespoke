"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { TEMPLATES, type Template } from "@/constants/templates";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { useGeneratorStore } from "@/features/generator/generator-store";
import { AuthModal } from "@/features/auth/auth-modal";

export interface TemplateSelectorSectionProps {
  isAuthenticated: boolean;
}

/**
 * Compact template picker for the generator. Name + uniform preview only —
 * no descriptions, tags, or filter chrome.
 */
export function TemplateSelectorSection({ isAuthenticated }: TemplateSelectorSectionProps) {
  const templateId = useGeneratorStore((state) => state.templateId);
  const setTemplateId = useGeneratorStore((state) => state.setTemplateId);
  const businessName = useGeneratorStore((state) => state.businessName);
  const reviewUrl = useGeneratorStore((state) => state.reviewUrl);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingTemplateId, setPendingTemplateId] = useState<string | null>(null);

  function handleSelect(template: Template) {
    if (template.isPremium && !isAuthenticated) {
      setPendingTemplateId(template.id);
      setShowAuthModal(true);
      return;
    }
    setTemplateId(template.id);
  }

  function handleAuthSuccess() {
    if (pendingTemplateId) {
      setTemplateId(pendingTemplateId);
      setPendingTemplateId(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-foreground">Template</p>
        <Link
          href="/templates"
          className="flex items-center gap-1 text-xs font-medium text-foreground-secondary underline-offset-4 hover:text-foreground hover:underline"
        >
          All templates
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="max-h-[320px] overflow-y-auto rounded-md border border-border p-2">
        <div className="grid grid-cols-2 gap-2">
          {TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              density="compact"
              isSelected={template.id === templateId}
              isLocked={template.isPremium && !isAuthenticated}
              previewBusinessName={businessName || undefined}
              previewReviewUrl={reviewUrl || undefined}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </div>

      <AuthModal
        open={showAuthModal}
        onOpenChange={setShowAuthModal}
        defaultTab="sign-up"
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
