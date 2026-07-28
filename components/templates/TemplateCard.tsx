"use client";

import { Check, Heart, Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DEFAULT_PREVIEW_BUSINESS_NAME,
  DEFAULT_PREVIEW_REVIEW_URL,
  type Template,
} from "@/constants/templates";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";

export interface TemplateCardProps {
  template: Template;
  isSelected?: boolean;
  isFavorite?: boolean;
  isLocked?: boolean;
  /** Compact mode for generator sidebar — preview + name only. */
  density?: "default" | "compact";
  previewBusinessName?: string;
  previewReviewUrl?: string;
  onSelect?: (template: Template) => void;
  onToggleFavorite?: (template: Template) => void;
  className?: string;
}

/**
 * Uniform preview frame: fixed 3:4 stage so mixed print sizes/orientations
 * don't shatter the grid. Cards are letterboxed inside, not stretched.
 */
function PreviewStage({
  template,
  businessName,
  reviewUrl,
  compact,
}: {
  template: Template;
  businessName: string;
  reviewUrl: string;
  compact?: boolean;
}) {
  const isLandscape = template.size.widthIn > template.size.heightIn;

  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-center",
        compact ? "aspect-[4/5] p-3" : "aspect-[3/4] p-5",
      )}
      style={{
        background:
          "radial-gradient(ellipse 80% 70% at 50% 40%, #F7F3EC 0%, #E8E2D8 100%)",
      }}
    >
      <div className={cn("w-full", isLandscape ? "max-w-[94%]" : "max-w-[80%]")}>
        <TemplateRenderer
          template={template}
          businessName={businessName}
          reviewUrl={reviewUrl}
          className="pointer-events-none shadow-[0_8px_28px_rgba(28,25,23,0.12)]"
        />
      </div>
    </div>
  );
}

export function TemplateCard({
  template,
  isSelected = false,
  isFavorite = false,
  isLocked = false,
  density = "default",
  previewBusinessName,
  previewReviewUrl,
  onSelect,
  onToggleFavorite,
  className,
}: TemplateCardProps) {
  const businessName = previewBusinessName ?? DEFAULT_PREVIEW_BUSINESS_NAME;
  const reviewUrl = previewReviewUrl ?? DEFAULT_PREVIEW_REVIEW_URL;
  const compact = density === "compact";

  return (
    <div
      className={cn(
        "group relative flex w-full flex-col overflow-hidden rounded-md border bg-surface transition-colors",
        isSelected
          ? "border-foreground ring-1 ring-foreground"
          : "border-border hover:border-foreground/30",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onSelect?.(template)}
        aria-pressed={isSelected}
        className="flex w-full flex-col text-left"
      >
        <PreviewStage
          template={template}
          businessName={businessName}
          reviewUrl={reviewUrl}
          compact={compact}
        />

        {isSelected ? (
          <span className="absolute top-2.5 left-2.5 flex size-6 items-center justify-center rounded-full bg-foreground text-background">
            <Check className="size-3.5" aria-hidden="true" />
          </span>
        ) : null}

        {isLocked ? (
          <span className="absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-full bg-white/95 text-foreground shadow-sm">
            <Lock className="size-3" aria-hidden="true" />
            <span className="sr-only">Premium — account required</span>
          </span>
        ) : null}

        <div className={cn("flex flex-col", compact ? "gap-0.5 px-3 py-2.5" : "gap-1 px-4 py-3")}>
          <p className={cn("truncate font-medium text-foreground", compact ? "text-sm" : "text-base")}>
            {template.name}
          </p>
          {!compact ? (
            <p className="truncate text-xs text-foreground-muted">{template.recommendedUse}</p>
          ) : null}
        </div>
      </button>

      {!compact && onToggleFavorite ? (
        <button
          type="button"
          onClick={() => onToggleFavorite(template)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          className={cn(
            "absolute top-2.5 right-2.5 flex size-7 items-center justify-center rounded-full bg-white/95 shadow-sm",
            isFavorite ? "text-foreground" : "text-foreground-muted hover:text-foreground",
            isLocked && "right-10",
          )}
        >
          <Heart className={cn("size-3.5", isFavorite && "fill-current")} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
