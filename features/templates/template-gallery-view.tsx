"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { PageHeader } from "@/components/common/page-header";
import { TemplateGrid } from "@/components/templates/TemplateGrid";
import { TEMPLATES, type Template } from "@/constants/templates";
import { useAuth } from "@/hooks/use-auth";
import { AuthModal } from "@/features/auth/auth-modal";
import { MarketingShell } from "@/components/layout/marketing-shell";

/**
 * Full template gallery: every template, with the same filters used
 * elsewhere, so browsing here always matches what the generator can render.
 * Selecting a template hands off straight to the generator, preselected.
 */
export function TemplateGalleryView() {
  const router = useRouter();
  const auth = useAuth();
  const [pendingTemplateId, setPendingTemplateId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  function goToGenerator(templateId: string) {
    router.push(`/generator?template=${encodeURIComponent(templateId)}`);
  }

  function handleSelect(template: Template) {
    if (template.isPremium && !auth.isAuthenticated) {
      setPendingTemplateId(template.id);
      setShowAuthModal(true);
      return;
    }
    goToGenerator(template.id);
  }

  function handleAuthSuccess() {
    if (pendingTemplateId) goToGenerator(pendingTemplateId);
  }

  return (
    <MarketingShell>
      <div className="container-landing mx-auto flex max-w-[1400px] flex-col gap-8 py-10">
        <PageHeader
          title="Templates"
          description="Every layout is professionally designed and print ready. Choose one to start personalizing your review card."
        />

        <TemplateGrid templates={TEMPLATES} hasPremiumAccess={auth.isAuthenticated} onSelectTemplate={handleSelect} />
      </div>

      <AuthModal
        open={showAuthModal}
        onOpenChange={setShowAuthModal}
        defaultTab="sign-up"
        onSuccess={handleAuthSuccess}
      />
    </MarketingShell>
  );
}
