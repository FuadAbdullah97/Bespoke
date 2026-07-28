"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PREVIEW_SIZE = 280;
const OUTPUT_SIZE = 512;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export interface LogoCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: File | null;
  onCropped: (blob: Blob) => void;
}

interface Offset {
  x: number;
  y: number;
}

interface DragState {
  startX: number;
  startY: number;
  originOffset: Offset;
}

/**
 * Minimal, dependency-free square crop UI (PRD "simple crop UI"): drag to
 * reposition, slide to zoom, apply to produce a square PNG blob ready for
 * upload. Runs entirely on <canvas> — no cropping library required.
 */
export function LogoCropDialog({ open, onOpenChange, file, onCropped }: LogoCropDialogProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!file || !open) {
      setIsReady(false);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      imageRef.current = image;
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setIsReady(true);
    };
    image.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, open]);

  const clampOffset = useCallback((next: Offset, currentZoom: number): Offset => {
    const image = imageRef.current;
    if (!image) return next;
    const baseScale = Math.max(PREVIEW_SIZE / image.width, PREVIEW_SIZE / image.height);
    const scale = baseScale * currentZoom;
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    const maxX = Math.max(0, (drawWidth - PREVIEW_SIZE) / 2);
    const maxY = Math.max(0, (drawHeight - PREVIEW_SIZE) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, next.x)),
      y: Math.min(maxY, Math.max(-maxY, next.y)),
    };
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image || !isReady) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

    const baseScale = Math.max(PREVIEW_SIZE / image.width, PREVIEW_SIZE / image.height);
    const scale = baseScale * zoom;
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    const x = (PREVIEW_SIZE - drawWidth) / 2 + offset.x;
    const y = (PREVIEW_SIZE - drawHeight) / 2 + offset.y;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    ctx.clip();
    ctx.drawImage(image, x, y, drawWidth, drawHeight);
    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 1;
    for (const fraction of [1 / 3, 2 / 3]) {
      ctx.beginPath();
      ctx.moveTo(PREVIEW_SIZE * fraction, 0);
      ctx.lineTo(PREVIEW_SIZE * fraction, PREVIEW_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, PREVIEW_SIZE * fraction);
      ctx.lineTo(PREVIEW_SIZE, PREVIEW_SIZE * fraction);
      ctx.stroke();
    }
  }, [zoom, offset, isReady]);

  useEffect(() => {
    draw();
  }, [draw]);

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    dragRef.current = { startX: event.clientX, startY: event.clientY, originOffset: offset };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!dragRef.current) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    setOffset(
      clampOffset(
        { x: dragRef.current.originOffset.x + dx, y: dragRef.current.originOffset.y + dy },
        zoom,
      ),
    );
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  function handleZoomChange(value: number) {
    setZoom(value);
    setOffset((prev) => clampOffset(prev, value));
  }

  function handleReset() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function handleApply() {
    const image = imageRef.current;
    if (!image) return;

    const outputCanvas = document.createElement("canvas");
    outputCanvas.width = OUTPUT_SIZE;
    outputCanvas.height = OUTPUT_SIZE;
    const ctx = outputCanvas.getContext("2d");
    if (!ctx) return;

    const outputRatio = OUTPUT_SIZE / PREVIEW_SIZE;
    const baseScale = Math.max(PREVIEW_SIZE / image.width, PREVIEW_SIZE / image.height);
    const scale = baseScale * zoom * outputRatio;
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    const x = (OUTPUT_SIZE - drawWidth) / 2 + offset.x * outputRatio;
    const y = (OUTPUT_SIZE - drawHeight) / 2 + offset.y * outputRatio;

    ctx.drawImage(image, x, y, drawWidth, drawHeight);
    outputCanvas.toBlob((blob) => {
      if (blob) onCropped(blob);
    }, "image/png");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Crop Logo</DialogTitle>
          <DialogDescription>Drag to reposition, and use the slider to zoom.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4">
          <canvas
            ref={canvasRef}
            width={PREVIEW_SIZE}
            height={PREVIEW_SIZE}
            className="cursor-grab touch-none rounded-full border border-border bg-secondary active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          />
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.05}
            value={zoom}
            onChange={(event) => handleZoomChange(Number(event.target.value))}
            className="w-full accent-foreground"
            aria-label="Zoom"
          />
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs font-medium text-foreground-secondary hover:text-foreground hover:underline"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleApply} disabled={!isReady}>
            Apply Crop
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
