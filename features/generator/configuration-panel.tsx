"use client";

import { Separator } from "@/components/ui/separator";
import { ReviewUrlField } from "@/features/generator/review-url-field";
import { BusinessNameField } from "@/features/generator/business-name-field";
import { CardMessageFields } from "@/features/generator/card-message-fields";
import { TemplateSelectorSection } from "@/features/generator/template-selector-section";
import { BrandPersonalizationSection } from "@/features/generator/brand-personalization-section";
import { ExportOptionsSection } from "@/features/generator/export-options-section";
import { ActionsSection } from "@/features/generator/actions-section";

export interface ConfigurationPanelProps {
  isAuthenticated: boolean;
  userId: string | null;
  onRequestSaveDesign: () => void;
}

/** Left panel: everything needed to configure a design, top to bottom per the PRD's "Left Panel Sections". */
export function ConfigurationPanel({
  isAuthenticated,
  userId,
  onRequestSaveDesign,
}: ConfigurationPanelProps) {
  return (
    <div className="flex flex-col gap-6">
      <ReviewUrlField />
      <BusinessNameField isAuthenticated={isAuthenticated} />

      <Separator />
      <TemplateSelectorSection isAuthenticated={isAuthenticated} />
      <CardMessageFields />

      <Separator />
      <BrandPersonalizationSection isAuthenticated={isAuthenticated} userId={userId} />

      <Separator />
      <ExportOptionsSection onRequestSaveDesign={onRequestSaveDesign} />

      <Separator />
      <ActionsSection onRequestSaveDesign={onRequestSaveDesign} />
    </div>
  );
}
