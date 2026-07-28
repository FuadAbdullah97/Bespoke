"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { toast } from "@/components/ui/sonner";
import { getTemplateById } from "@/constants/templates";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { recordDownload } from "@/services/download-service";
import { createClient } from "@/lib/supabase/client";
import type { SavedDesign, ExportFormat } from "@/types/design";
import { runExport, type ExportKind } from "@/features/generator/export-design";

interface PendingExport {
  design: SavedDesign;
  businessName: string;
  format: ExportFormat;
}

/** `jpg` has no dedicated raster pipeline yet — export at the same PNG tier rather than blocking the action. */
const FORMAT_TO_KIND: Record<ExportFormat, ExportKind> = {
  png: "png",
  pdf: "pdf",
  svg: "svg",
  jpg: "jpg",
};

export interface UseDesignExportResult {
  /** Mount this once, anywhere in the page tree — it renders an offscreen capture target while an export is running. */
  exportStage: ReactNode;
  isExporting: boolean;
  download: (design: SavedDesign, businessName: string, format: ExportFormat) => void;
}

/**
 * Renders an offscreen `TemplateRenderer` on demand and captures it through
 * the generator's export pipeline (`features/generator/export-design.ts`).
 * Shared by My Designs and the Dashboard's "Download Previous Design" quick
 * action so both reuse identical rendering + export logic.
 */
export function useDesignExport(userId: string | null): UseDesignExportResult {
  const [pending, setPending] = useState<PendingExport | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const nodeRef = useRef<HTMLDivElement | null>(null);

  const download = useCallback(
    (design: SavedDesign, businessName: string, format: ExportFormat) => {
      if (!getTemplateById(design.templateId)) {
        toast.error("This design's template is no longer available.");
        return;
      }
      setIsExporting(true);
      setPending({ design, businessName, format });
    },
    [],
  );

  useEffect(() => {
    if (!pending) return;
    let cancelled = false;
    let innerFrame: number | null = null;

    function finish() {
      if (!cancelled) {
        setIsExporting(false);
        setPending(null);
      }
    }

    // Two frames: one for the offscreen node to mount, one for the QR SVG to paint.
    const frame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => {
        void (async () => {
          if (cancelled) return;
          if (!nodeRef.current) {
            toast.error("The export preview wasn't ready. Please try again.");
            finish();
            return;
          }
          const template = getTemplateById(pending.design.templateId);
          if (!template) {
            toast.error("This design's template is no longer available.");
            finish();
            return;
          }

          try {
            await runExport(FORMAT_TO_KIND[pending.format], {
              node: nodeRef.current,
              template,
              businessName: pending.businessName,
            });

            if (userId) {
              const supabase = createClient();
              await recordDownload(supabase, userId, {
                designId: pending.design.id,
                downloadType: pending.format,
              });
            }

            toast.success("Download ready", {
              description: `${pending.design.name} saved to your device.`,
            });
          } catch {
            toast.error("Couldn't export this design. Please try again.");
          } finally {
            finish();
          }
        })();
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (innerFrame !== null) cancelAnimationFrame(innerFrame);
    };
  }, [pending, userId]);

  const template = pending ? getTemplateById(pending.design.templateId) : undefined;

  const exportStage: ReactNode =
    pending && template ? (
      <div aria-hidden="true" className="pointer-events-none fixed top-0 -left-[9999px]" style={{ width: 1200 }}>
        <div ref={nodeRef}>
          <TemplateRenderer
            template={template}
            businessName={pending.businessName}
            reviewUrl={pending.design.reviewLink}
            logoUrl={pending.design.layoutSettings.logoUrl ?? undefined}
            headline={pending.design.layoutSettings.content.headline}
            supporting={pending.design.layoutSettings.content.supportingText}
            ctaText={pending.design.layoutSettings.content.callToAction}
            colors={{
              background: pending.design.layoutSettings.colors.neutral,
              textColor: pending.design.layoutSettings.colors.text,
              accentColor: pending.design.layoutSettings.colors.accent,
            }}
            qrOptions={{
              fgColor: pending.design.layoutSettings.qr.foregroundColor,
              bgColor: pending.design.layoutSettings.qr.backgroundColor,
              marginSize: pending.design.layoutSettings.qr.quietZone,
            }}
          />
        </div>
      </div>
    ) : null;

  return { exportStage, isExporting, download };
}
