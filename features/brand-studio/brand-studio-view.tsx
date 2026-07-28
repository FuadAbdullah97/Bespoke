"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/sonner";
import { createClient } from "@/lib/supabase/client";
import { updateBrandProfile } from "@/services/brand-service";
import {
  brandProfileFormSchema,
  type BrandProfileFormInput,
  type BrandProfileFormValues,
} from "@/lib/validations/brand";
import type { BrandProfile, BrandRecommendation } from "@/types/brand";

import { BusinessInfoSection } from "@/features/brand-studio/business-info-section";
import { LogoSection } from "@/features/brand-studio/logo-section";
import { ColorsSection } from "@/features/brand-studio/colors-section";
import { RecommendationBanner } from "@/features/brand-studio/recommendation-banner";
import { TypographySection } from "@/features/brand-studio/typography-section";
import { PreferredTemplateSection } from "@/features/brand-studio/preferred-template-section";
import { ReviewLinkSection } from "@/features/brand-studio/review-link-section";
import { BrandPreviewPanel } from "@/features/brand-studio/brand-preview-panel";

export interface BrandStudioViewProps {
  userId: string;
  brandProfile: BrandProfile;
}

function toFormValues(profile: BrandProfile): BrandProfileFormValues {
  return {
    businessName: profile.businessName,
    logoUrl: profile.logoUrl,
    colors: profile.colors,
    typography: profile.typography,
    website: profile.website,
    instagram: profile.instagram,
    phone: profile.phone,
    address: profile.address,
    reviewLink: profile.reviewLink,
    preferredTemplateId: profile.preferredTemplateId,
  };
}

export function BrandStudioView({ userId, brandProfile }: BrandStudioViewProps) {
  const [recommendation, setRecommendation] = useState<BrandRecommendation | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<BrandProfileFormInput, unknown, BrandProfileFormValues>({
    resolver: zodResolver(brandProfileFormSchema),
    defaultValues: toFormValues(brandProfile),
  });

  const watchedValues = watch();

  function handleLogoUrlChange(url: string | null) {
    // The logo itself is already persisted by `LogoSection`; this only keeps
    // the form (and preview) in sync, so it never blocks or requires "Save".
    setValue("logoUrl", url, { shouldDirty: false });
  }

  function handleApplyRecommendation() {
    if (!recommendation) return;
    setValue("colors", recommendation.colors, { shouldDirty: true, shouldValidate: true });
    setValue("typography", recommendation.typography, { shouldDirty: true });
    if (recommendation.recommendedTemplateId) {
      setValue("preferredTemplateId", recommendation.recommendedTemplateId, { shouldDirty: true });
    }
    setRecommendation(null);
    toast.success("Recommendations applied — review and save when you're ready.");
  }

  async function onSubmit(values: BrandProfileFormValues) {
    setIsSaving(true);
    try {
      const supabase = createClient();
      const result = await updateBrandProfile(supabase, userId, values);
      if (result.error) {
        toast.error(result.error.message || "Couldn't save your brand. Please try again.");
        return;
      }
      reset(toFormValues(result.data));
      toast.success("Brand saved.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Brand Studio"
        description="Manage your logo, colors, and identity — every design starts here."
        actions={
          <Button
            type="submit"
            form="brand-studio-form"
            disabled={!isDirty || isSaving}
            isLoading={isSaving}
          >
            Save Changes
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
        <form
          id="brand-studio-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-8"
        >
          <BusinessInfoSection register={register} errors={errors} />
          <Separator />

          <LogoSection
            userId={userId}
            logoUrl={watchedValues.logoUrl ?? null}
            onLogoUrlChange={handleLogoUrlChange}
            onRecommendation={setRecommendation}
          />

          {recommendation ? (
            <RecommendationBanner
              recommendation={recommendation}
              onApply={handleApplyRecommendation}
              onDismiss={() => setRecommendation(null)}
            />
          ) : null}

          <Separator />
          <ColorsSection
            control={control}
            logoUrl={watchedValues.logoUrl ?? null}
            onRecommendation={setRecommendation}
          />

          <Separator />
          <TypographySection control={control} />

          <Separator />
          <PreferredTemplateSection control={control} />

          <Separator />
          <ReviewLinkSection register={register} errors={errors} />
        </form>

        <BrandPreviewPanel
          businessName={watchedValues.businessName}
          logoUrl={watchedValues.logoUrl ?? null}
          colors={watchedValues.colors}
          preferredTemplateId={watchedValues.preferredTemplateId ?? null}
          reviewLink={watchedValues.reviewLink ?? ""}
        />
      </div>
    </div>
  );
}
