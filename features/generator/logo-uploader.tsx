"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  readImageDimensions,
  validateLogoDimensions,
  validateLogoFile,
} from "@/lib/validations/logo";
import { analyzeLogoFile } from "@/services/brand-analysis";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { uploadLogo } from "@/services/storage-service";
import { useGeneratorStore } from "@/features/generator/generator-store";

export interface LogoUploaderProps {
  userId: string | null;
}

export function LogoUploader({ userId }: LogoUploaderProps) {
  const logoUrl = useGeneratorStore((state) => state.logoUrl);
  const colors = useGeneratorStore((state) => state.colors);
  const setLogoUrl = useGeneratorStore((state) => state.setLogoUrl);
  const setColors = useGeneratorStore((state) => state.setColors);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);

  async function applyBrandMatch(file: File, hadExistingColors: boolean) {
    try {
      const recommendation = await analyzeLogoFile(file);
      if (!hadExistingColors) {
        setColors(recommendation.colors);
        toast.success("Brand colors matched from your logo.", {
          description: "Fine-tune any color below — your choices always win.",
        });
      }
    } catch {
      // Brand matching is a non-critical enhancement — the logo upload itself already succeeded.
    }
  }

  async function handleFileSelected(file: File) {
    const typeAndSize = validateLogoFile(file);
    if (!typeAndSize.valid) {
      toast.error(typeAndSize.errorMessage ?? "That file can't be used as a logo.");
      return;
    }

    setIsProcessing(true);
    try {
      const dimensions = await readImageDimensions(file);
      const dimensionCheck = validateLogoDimensions(dimensions.width, dimensions.height);
      if (!dimensionCheck.valid) {
        toast.error(dimensionCheck.errorMessage ?? "That image size can't be used as a logo.");
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      setLogoUrl(objectUrl);
      void applyBrandMatch(file, colors !== null);

      if (userId && isSupabaseConfigured()) {
        const supabase = createClient();
        const result = await uploadLogo(supabase, userId, file);
        if (result.data) {
          setLogoUrl(result.data.publicUrl);
          URL.revokeObjectURL(objectUrl);
        } else {
          toast.warning("Logo is previewing locally, but couldn't be saved to your account yet.");
        }
      }
    } catch {
      toast.error("Couldn't read that image. Please try a different file.");
    } finally {
      setIsProcessing(false);
    }
  }

  function handleUrlImport() {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        toast.error("URL must start with http:// or https://");
        return;
      }
      const ext = parsed.pathname.toLowerCase();
      if (!/\.(png|jpg|jpeg|svg|webp|gif|avif)$/.test(ext) && !parsed.search.includes("image")) {
        toast.warning("URL imported, but verify it links directly to an image file.");
      }
    } catch {
      toast.error("Enter a valid image URL.");
      return;
    }
    setLogoUrl(trimmed);
    setUrlDraft("");
    setShowUrlInput(false);
  }

  function handleRemove() {
    setLogoUrl(null);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label>Logo</Label>
        {logoUrl ? (
          <button
            type="button"
            onClick={handleRemove}
            className="flex items-center gap-1 text-xs font-medium text-destructive hover:underline"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Remove
          </button>
        ) : null}
      </div>

      <div
        className={cn(
          "flex items-center gap-3 rounded-md border border-dashed border-border p-3",
          logoUrl && "border-solid",
        )}
      >
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-background-secondary">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- user-provided logo preview, not a static asset
            <img src={logoUrl} alt="Logo preview" className="h-full w-full object-contain" />
          ) : (
            <ImagePlus className="size-5 text-foreground-muted" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
          >
            {isProcessing ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
            {logoUrl ? "Replace" : "Upload"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setShowUrlInput((prev) => !prev)}
          >
            <Link2 className="size-3.5" aria-hidden="true" />
            From URL
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFileSelected(file);
            event.target.value = "";
          }}
        />
      </div>

      {showUrlInput ? (
        <div className="flex gap-2">
          <Input
            type="url"
            placeholder="https://example.com/logo.png"
            value={urlDraft}
            onChange={(event) => setUrlDraft(event.target.value)}
            className="h-9 text-sm"
          />
          <Button type="button" size="sm" onClick={handleUrlImport}>
            Import
          </Button>
        </div>
      ) : null}

      <p className="text-xs text-foreground-muted">PNG, JPG, WEBP, or SVG. Up to 5MB.</p>
    </div>
  );
}
