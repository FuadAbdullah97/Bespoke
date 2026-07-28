"use client";

import { Copy, Download, MoreVertical, Pencil, Trash2 } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { getTemplateById } from "@/constants/templates";
import type { SavedDesign } from "@/types/design";
import type { DownloadType } from "@/types/database";
import { formatRelativeDate } from "@/utils/format";

export interface DesignCardProps {
  design: SavedDesign;
  businessName: string;
  isBusy: boolean;
  onEdit: () => void;
  onDuplicate: () => void;
  onDownload: (format: DownloadType) => void;
  onDelete: () => void;
}

export function DesignCard({
  design,
  businessName,
  isBusy,
  onEdit,
  onDuplicate,
  onDownload,
  onDelete,
}: DesignCardProps) {
  const template = getTemplateById(design.templateId);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3 shadow-soft-xs transition-shadow duration-150 hover:shadow-soft-md">
      <button
        type="button"
        onClick={onEdit}
        className="overflow-hidden rounded-md bg-background-secondary p-4 text-left"
        aria-label={`Edit ${design.name}`}
      >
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
      </button>

      <div className="flex items-start justify-between gap-2 px-1">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-sm font-medium text-foreground">{design.name}</p>
          <p className="text-xs text-foreground-secondary">
            {template?.name ?? "Unknown template"} · {formatRelativeDate(design.updatedAt)}
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 shrink-0"
              disabled={isBusy}
              aria-label={`Actions for ${design.name}`}
            >
              <MoreVertical className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="size-3.5" aria-hidden="true" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDuplicate}>
              <Copy className="size-3.5" aria-hidden="true" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDownload("pdf")}>
              <Download className="size-3.5" aria-hidden="true" />
              Download PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDownload("png")}>
              <Download className="size-3.5" aria-hidden="true" />
              Download PNG
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onDelete}>
              <Trash2 className="size-3.5" aria-hidden="true" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
