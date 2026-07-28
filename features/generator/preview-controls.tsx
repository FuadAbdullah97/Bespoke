"use client";

import { Maximize2, Minus, Plus, RotateCcw, ScanLine, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useGeneratorStore } from "@/features/generator/generator-store";

export interface PreviewControlsProps {
  zoomPercent: number;
}

/** Right panel toolbar: Zoom, Fit Screen, Actual Size, safe area / margin toggles, Reset Zoom — per the PRD's "Preview Controls". */
export function PreviewControls({ zoomPercent }: PreviewControlsProps) {
  const zoomMode = useGeneratorStore((state) => state.zoomMode);
  const showSafeArea = useGeneratorStore((state) => state.showSafeArea);
  const showMargins = useGeneratorStore((state) => state.showMargins);
  const zoomIn = useGeneratorStore((state) => state.zoomIn);
  const zoomOut = useGeneratorStore((state) => state.zoomOut);
  const setZoomMode = useGeneratorStore((state) => state.setZoomMode);
  const resetZoom = useGeneratorStore((state) => state.resetZoom);
  const toggleSafeArea = useGeneratorStore((state) => state.toggleSafeArea);
  const toggleMargins = useGeneratorStore((state) => state.toggleMargins);

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-card p-1.5">
      <Button type="button" variant="ghost" size="icon" aria-label="Zoom out" onClick={zoomOut}>
        <Minus className="size-4" aria-hidden="true" />
      </Button>
      <span className="min-w-12 text-center text-xs font-medium tabular-nums text-foreground-secondary">
        {zoomPercent}%
      </span>
      <Button type="button" variant="ghost" size="icon" aria-label="Zoom in" onClick={zoomIn}>
        <Plus className="size-4" aria-hidden="true" />
      </Button>

      <Separator orientation="vertical" className="mx-1 h-6" />

      <Button
        type="button"
        variant={zoomMode === "fit" ? "secondary" : "ghost"}
        size="sm"
        onClick={() => setZoomMode("fit")}
      >
        <Maximize2 className="size-3.5" aria-hidden="true" />
        Fit Screen
      </Button>
      <Button
        type="button"
        variant={zoomMode === "actual" ? "secondary" : "ghost"}
        size="sm"
        onClick={() => setZoomMode("actual")}
      >
        <Square className="size-3.5" aria-hidden="true" />
        Actual Size
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={resetZoom}>
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Reset
      </Button>

      <Separator orientation="vertical" className="mx-1 h-6" />

      <Button
        type="button"
        variant={showSafeArea ? "secondary" : "ghost"}
        size="sm"
        aria-pressed={showSafeArea}
        onClick={toggleSafeArea}
      >
        <ScanLine className={cn("size-3.5")} aria-hidden="true" />
        Safe Area
      </Button>
      <Button
        type="button"
        variant={showMargins ? "secondary" : "ghost"}
        size="sm"
        aria-pressed={showMargins}
        onClick={toggleMargins}
      >
        Print Margins
      </Button>
    </div>
  );
}
