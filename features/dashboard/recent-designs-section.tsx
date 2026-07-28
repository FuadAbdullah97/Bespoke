import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { getTemplateById } from "@/constants/templates";
import type { SavedDesign } from "@/types/design";
import { formatRelativeDate } from "@/utils/format";

const MAX_VISIBLE_DESIGNS = 4;

export interface RecentDesignsSectionProps {
  designs: SavedDesign[];
  businessName: string;
}

export function RecentDesignsSection({ designs, businessName }: RecentDesignsSectionProps) {
  if (designs.length === 0) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No saved designs yet"
        description="Generate a review card and save it to see it here — your saved designs stay ready to edit, duplicate, or download anytime."
        action={
          <Button asChild>
            <Link href="/generator">Create Your First Design</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {designs.slice(0, MAX_VISIBLE_DESIGNS).map((design) => {
          const template = getTemplateById(design.templateId);
          return (
            <Link
              key={design.id}
              href="/designs"
              className="group flex flex-col gap-4 rounded-lg border border-border bg-card p-3 shadow-soft-xs transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-soft-md"
            >
              <div className="overflow-hidden rounded-md bg-background-secondary p-4">
                {template ? (
                  <TemplateRenderer
                    template={template}
                    businessName={businessName}
                    reviewUrl={design.reviewLink}
                    logoUrl={design.layoutSettings.logoUrl ?? undefined}
                    headline={design.layoutSettings.content.headline}
                    supporting={design.layoutSettings.content.supportingText}
                    ctaText={design.layoutSettings.content.callToAction}
                    colors={{
                      background: design.layoutSettings.colors.neutral,
                      textColor: design.layoutSettings.colors.text,
                      accentColor: design.layoutSettings.colors.accent,
                    }}
                    className="pointer-events-none"
                  />
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center text-xs text-foreground-muted">
                    Template unavailable
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-1 px-1 pb-1">
                <p className="truncate text-sm font-semibold text-foreground">{design.name}</p>
                <p className="text-xs text-foreground-secondary">
                  {template?.name ?? "Unknown template"} · {formatRelativeDate(design.updatedAt)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
      <Link
        href="/designs"
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-foreground underline-offset-4 hover:underline"
      >
        View all designs
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
