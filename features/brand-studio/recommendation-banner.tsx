"use client";

import { Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getTemplateById } from "@/constants/templates";
import type { BrandRecommendation } from "@/types/brand";

export interface RecommendationBannerProps {
  recommendation: BrandRecommendation;
  onApply: () => void;
  onDismiss: () => void;
}

/**
 * PRD "AI Brand Matching": recommendations are always shown educationally
 * and never applied without explicit confirmation.
 */
export function RecommendationBanner({ recommendation, onApply, onDismiss }: RecommendationBannerProps) {
  const recommendedTemplate = recommendation.recommendedTemplateId
    ? getTemplateById(recommendation.recommendedTemplateId)
    : undefined;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-accent/40 bg-accent/10 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-medium text-foreground">Brand match found</p>
            <p className="text-sm text-foreground-secondary">
              Based on your logo, we suggest a palette
              {recommendedTemplate ? <> and the &ldquo;{recommendedTemplate.name}&rdquo; template</> : null}.
              Nothing changes until you apply it.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {Object.values(recommendation.colors).map((hex, index) => (
                <span
                  key={`${hex}-${index}`}
                  className="size-6 rounded-full border border-border"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            {recommendation.notes.length > 0 ? (
              <ul className="flex flex-col gap-1 pt-1 text-xs text-foreground-secondary">
                {recommendation.notes.map((note, index) => (
                  <li key={index}>{note}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss recommendation"
          className="shrink-0 rounded-sm p-1 text-foreground-secondary transition-colors hover:bg-accent/20 hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="flex justify-end">
        <Button type="button" size="sm" onClick={onApply}>
          Apply Recommendations
        </Button>
      </div>
    </div>
  );
}
