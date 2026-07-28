"use client";

import { useState } from "react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSavedDesign } from "@/services/design-service";
import { getTemplateById } from "@/constants/templates";
import { useGeneratorStore } from "@/features/generator/generator-store";
import { validateReviewUrlValue } from "@/features/generator/validation";
import { buildLayoutSettingsFromDraft } from "@/features/generator/layout-settings";

export type SaveDesignStep = "idle" | "auth" | "name";

export interface UseSaveDesignParams {
  isAuthenticated: boolean;
  userId: string | null;
}

export interface UseSaveDesignResult {
  step: SaveDesignStep;
  isSaving: boolean;
  defaultName: string;
  requestSave: () => void;
  handleAuthSuccess: () => void;
  handleConfirm: (name: string) => Promise<void>;
  close: () => void;
}

/**
 * Encapsulates the full "Save Design" flow (auth gate → name it → persist)
 * so both the Actions panel and the post-download quick actions can trigger
 * the exact same behavior.
 */
export function useSaveDesign({ isAuthenticated, userId }: UseSaveDesignParams): UseSaveDesignResult {
  const [step, setStep] = useState<SaveDesignStep>("idle");
  const [isSaving, setIsSaving] = useState(false);

  const businessName = useGeneratorStore((state) => state.businessName);
  const reviewUrl = useGeneratorStore((state) => state.reviewUrl);
  const templateId = useGeneratorStore((state) => state.templateId);
  const headline = useGeneratorStore((state) => state.headline);
  const supporting = useGeneratorStore((state) => state.supporting);
  const colors = useGeneratorStore((state) => state.colors);
  const logoUrl = useGeneratorStore((state) => state.logoUrl);

  const template = getTemplateById(templateId);
  const defaultName = businessName.trim()
    ? `${businessName.trim()} — ${template?.name ?? "Review Card"}`
    : (template?.name ?? "Untitled Design");

  function requestSave() {
    setStep(isAuthenticated ? "name" : "auth");
  }

  function handleAuthSuccess() {
    setStep("name");
  }

  function close() {
    setStep("idle");
  }

  async function handleConfirm(name: string) {
    if (!userId) {
      toast.error("You need to be signed in to save a design.");
      setStep("auth");
      return;
    }
    if (!isSupabaseConfigured()) {
      toast.error("Saving designs isn't available in this environment yet.");
      return;
    }
    if (!businessName.trim()) {
      toast.error("Add your business name before saving.");
      return;
    }
    const reviewValidation = validateReviewUrlValue(reviewUrl);
    if (reviewValidation.state !== "valid") {
      toast.error("Add a valid Google review link before saving.");
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createClient();
      const result = await createSavedDesign(supabase, userId, {
        name,
        templateId,
        brandProfileId: null,
        layoutSettings: buildLayoutSettingsFromDraft({
          reviewUrl,
          businessName,
          templateId,
          headline,
          supporting,
          colors,
          logoUrl,
        }),
        reviewLink: reviewValidation.normalizedUrl,
      });

      if (result.error) {
        toast.error(result.error.message || "Couldn't save this design. Please try again.");
        return;
      }

      toast.success("Design saved.", { description: `"${name}" is now in My Designs.` });
      setStep("idle");
    } catch {
      toast.error("Couldn't save this design. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return { step, isSaving, defaultName, requestSave, handleAuthSuccess, handleConfirm, close };
}
