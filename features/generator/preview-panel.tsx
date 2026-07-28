"use client";

import { useEffect, useRef, useState } from "react";
import { Images } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { getTemplateById } from "@/constants/templates";
import { useGeneratorStore } from "@/features/generator/generator-store";
import { usePreviewRef } from "@/features/generator/preview-ref-context";
import { PreviewControls } from "@/features/generator/preview-controls";
import { PreviewGuidesOverlay } from "@/features/generator/preview-guides-overlay";
import { toTemplateColorOverride, toTemplateQrOptions } from "@/features/generator/color-mapping";

const BASE_CARD_WIDTH_PX = 340;
const CSS_PIXELS_PER_INCH = 96;
const MIN_FIT_SCALE = 0.25;
const MAX_FIT_SCALE = 1.25;

export interface PreviewPanelProps {
  isAuthenticated: boolean;
}

export function PreviewPanel({ isAuthenticated }: PreviewPanelProps) {
  const previewRef = usePreviewRef();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const templateId = useGeneratorStore((state) => state.templateId);
  const reviewUrl = useGeneratorStore((state) => state.reviewUrl);
  const businessName = useGeneratorStore((state) => state.businessName);
  const headline = useGeneratorStore((state) => state.headline);
  const supporting = useGeneratorStore((state) => state.supporting);
  const colors = useGeneratorStore((state) => state.colors);
  const logoUrl = useGeneratorStore((state) => state.logoUrl);
  const zoom = useGeneratorStore((state) => state.zoom);
  const zoomMode = useGeneratorStore((state) => state.zoomMode);
  const showSafeArea = useGeneratorStore((state) => state.showSafeArea);
  const showMargins = useGeneratorStore((state) => state.showMargins);

  const template = getTemplateById(templateId);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!template) {
    return (
      <EmptyState
        icon={Images}
        title="Choose a template to preview your card"
        description="Pick any template from the left panel — your preview will appear here instantly."
      />
    );
  }

  const cardAspect = template.size.heightIn / template.size.widthIn;
  const baseHeight = BASE_CARD_WIDTH_PX * cardAspect;

  const fitByWidth =
    containerSize.width > 0
      ? Math.max(MIN_FIT_SCALE, Math.min(MAX_FIT_SCALE, (containerSize.width - 48) / BASE_CARD_WIDTH_PX))
      : 1;
  const fitByHeight =
    containerSize.height > 0
      ? Math.max(MIN_FIT_SCALE, Math.min(MAX_FIT_SCALE, (containerSize.height - 48) / baseHeight))
      : 1;
  const fitScale = Math.min(fitByWidth, fitByHeight);

  const actualScale = (template.size.widthIn * CSS_PIXELS_PER_INCH) / BASE_CARD_WIDTH_PX;
  const effectiveScale = zoomMode === "fit" ? fitScale : zoomMode === "actual" ? actualScale : zoom;
  const zoomPercent = Math.round(effectiveScale * 100);

  const appliedColors = isAuthenticated ? colors : null;
  const reservedWidth = BASE_CARD_WIDTH_PX * effectiveScale;
  const reservedHeight = reservedWidth * cardAspect;

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-8">
      <PreviewControls zoomPercent={zoomPercent} />

      <div
        ref={containerRef}
        className="relative flex min-h-[520px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-[#F3F1EC] p-6 shadow-soft-sm lg:min-h-[640px]"
      >
        <div style={{ width: reservedWidth, height: reservedHeight }}>
          <div
            className="relative origin-top-left"
            style={{
              width: BASE_CARD_WIDTH_PX,
              transform: `scale(${effectiveScale})`,
              aspectRatio: `${template.size.widthIn} / ${template.size.heightIn}`,
            }}
          >
            <TemplateRenderer
              ref={previewRef}
              template={template}
              reviewUrl={reviewUrl.trim() || undefined}
              businessName={businessName.trim() || undefined}
              logoUrl={(isAuthenticated && logoUrl) || undefined}
              headline={headline.trim() || undefined}
              supporting={supporting.trim() || undefined}
              colors={toTemplateColorOverride(appliedColors)}
              qrOptions={toTemplateQrOptions(appliedColors)}
              className="absolute inset-0 h-full w-full shadow-md"
            />
            <PreviewGuidesOverlay showSafeArea={showSafeArea} showMargins={showMargins} />
          </div>
        </div>
      </div>
    </div>
  );
}
