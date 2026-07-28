"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AlertCircle, FileImage, FileText, Loader2, Printer } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getTemplateById } from "@/constants/templates";
import { useGeneratorStore } from "@/features/generator/generator-store";
import { usePreviewRef } from "@/features/generator/preview-ref-context";
import { validateReviewUrlValue } from "@/features/generator/validation";
import {
  EXPORT_KIND_LABELS,
  runExport,
  type ExportKind,
  type ExportRequest,
} from "@/features/generator/export-design";
import { QuickActionsDialog } from "@/features/generator/quick-actions-dialog";

interface ExportOption {
  kind: ExportKind;
  icon: LucideIcon;
  description: string;
}

const EXPORT_OPTIONS: ExportOption[] = [
  { kind: "pdf", icon: FileText, description: "Standard print-ready PDF" },
  { kind: "png", icon: FileImage, description: "Sharable image file" },
  { kind: "svg", icon: FileImage, description: "Vector format with a live QR code" },
  { kind: "print-pdf", icon: Printer, description: "PDF with a safe-area guide" },
  { kind: "png-high-res", icon: FileImage, description: "Maximum resolution for professional printing" },
];

export interface ExportOptionsSectionProps {
  onRequestSaveDesign: () => void;
}

export function ExportOptionsSection({ onRequestSaveDesign }: ExportOptionsSectionProps) {
  const previewRef = usePreviewRef();
  const reviewUrl = useGeneratorStore((state) => state.reviewUrl);
  const businessName = useGeneratorStore((state) => state.businessName);
  const templateId = useGeneratorStore((state) => state.templateId);
  const reset = useGeneratorStore((state) => state.reset);

  const [exportingKind, setExportingKind] = useState<ExportKind | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [lastKind, setLastKind] = useState<ExportKind | null>(null);
  const [showQuickActions, setShowQuickActions] = useState(false);

  const reviewValidation = validateReviewUrlValue(reviewUrl);
  const canExport = reviewValidation.state === "valid" && !exportingKind;
  const template = getTemplateById(templateId);

  async function handleExport(kind: ExportKind) {
    if (!template) {
      toast.error("Choose a template before exporting.");
      return;
    }
    if (reviewValidation.state !== "valid") {
      setStatusMessage("Add a valid Google review link before exporting.");
      toast.error("Add a valid Google review link before exporting.");
      return;
    }
    const node = previewRef.current;
    if (!node) {
      toast.error("The preview isn't ready yet. Please try again.");
      return;
    }

    setExportingKind(kind);
    setStatusMessage(`Preparing your ${EXPORT_KIND_LABELS[kind]}…`);

    const request: ExportRequest = { node, template, businessName: businessName || template.name };

    try {
      const outcome = await runExport(kind, request);
      setStatusMessage(`${EXPORT_KIND_LABELS[kind]} downloaded as ${outcome.filename}.`);
      setLastKind(kind);
      setShowQuickActions(true);
      toast.success("Your design is ready.", {
        description: `${outcome.filename} has been downloaded.`,
      });
    } catch {
      setStatusMessage(`Couldn't export ${EXPORT_KIND_LABELS[kind]}. Please try again.`);
      toast.error(`Couldn't export ${EXPORT_KIND_LABELS[kind]}. Please try again.`);
    } finally {
      setExportingKind(null);
    }
  }

  async function handleDownloadAgain() {
    if (lastKind) await handleExport(lastKind);
  }

  function handleCreateAnother() {
    reset();
    setShowQuickActions(false);
    toast.info("Ready for a new design.");
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-foreground">Export</p>

      {reviewValidation.state !== "valid" ? (
        <div className="flex items-start gap-2 rounded-sm border border-border bg-background-secondary px-3 py-2 text-xs text-foreground-secondary">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>Add a valid Google review link above to enable exporting.</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {EXPORT_OPTIONS.map(({ kind, icon: Icon, description }) => {
          const isBusy = exportingKind === kind;
          return (
            <Button
              key={kind}
              type="button"
              variant="secondary"
              className={cn("h-auto flex-col items-start gap-1 whitespace-normal px-3.5 py-3 text-left")}
              disabled={!canExport}
              onClick={() => handleExport(kind)}
            >
              <span className="flex w-full items-center gap-2 text-sm font-medium text-foreground">
                {isBusy ? (
                  <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                )}
                {EXPORT_KIND_LABELS[kind]}
              </span>
              <span className="text-xs font-normal text-foreground-secondary">{description}</span>
            </Button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only" role="status">
        {statusMessage}
      </p>

      <QuickActionsDialog
        open={showQuickActions}
        onOpenChange={setShowQuickActions}
        onDownloadAgain={handleDownloadAgain}
        onCreateAnother={handleCreateAnother}
        onSaveDesign={() => {
          setShowQuickActions(false);
          onRequestSaveDesign();
        }}
      />
    </div>
  );
}
