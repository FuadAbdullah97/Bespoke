"use client";

import { useEffect, useRef, useState } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { useAuth } from "@/hooks/use-auth";
import { useGeneratorStore } from "@/features/generator/generator-store";
import { PreviewRefProvider } from "@/features/generator/preview-ref-context";
import { ConfigurationPanel } from "@/features/generator/configuration-panel";
import { PreviewPanel } from "@/features/generator/preview-panel";
import { useSaveDesign } from "@/features/generator/use-save-design";
import { AuthModal } from "@/features/auth/auth-modal";
import { SaveDesignDialog } from "@/features/generator/save-design-dialog";

export interface GeneratorViewProps {
  initialTemplateId?: string;
}

export function GeneratorView({ initialTemplateId }: GeneratorViewProps) {
  const previewRef = useRef<HTMLDivElement>(null);
  const auth = useAuth();
  const applyTemplateFromUrl = useGeneratorStore((state) => state.applyTemplateFromUrl);
  const [showHeaderAuthModal, setShowHeaderAuthModal] = useState(false);

  useEffect(() => {
    useGeneratorStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (initialTemplateId) applyTemplateFromUrl(initialTemplateId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTemplateId]);

  const saveDesign = useSaveDesign({
    isAuthenticated: auth.isAuthenticated,
    userId: auth.user?.id ?? null,
  });

  return (
    <PreviewRefProvider refObject={previewRef}>
      {/* Page height adjusts naturally to content — no artificial height bounds or white space voids */}
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader />

        <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col pt-20 lg:flex-row">
          <aside className="shrink-0 border-b border-border px-4 py-6 sm:px-6 lg:w-[440px] lg:border-r lg:border-b-0 lg:py-8">
            <ConfigurationPanel
              isAuthenticated={auth.isAuthenticated}
              userId={auth.user?.id ?? null}
              onRequestSaveDesign={saveDesign.requestSave}
            />
          </aside>

          <main className="flex flex-1 flex-col p-4 sm:p-6 lg:p-8">
            <PreviewPanel isAuthenticated={auth.isAuthenticated} />
          </main>
        </div>
      </div>

      <AuthModal
        open={saveDesign.step === "auth"}
        onOpenChange={(open) => !open && saveDesign.close()}
        defaultTab="sign-up"
        onSuccess={saveDesign.handleAuthSuccess}
      />
      <AuthModal
        open={showHeaderAuthModal}
        onOpenChange={setShowHeaderAuthModal}
        defaultTab="sign-in"
      />
      <SaveDesignDialog
        open={saveDesign.step === "name"}
        onOpenChange={(open) => !open && saveDesign.close()}
        defaultName={saveDesign.defaultName}
        isSaving={saveDesign.isSaving}
        onConfirm={saveDesign.handleConfirm}
      />
    </PreviewRefProvider>
  );
}
