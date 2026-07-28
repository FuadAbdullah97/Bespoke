"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { readImageDimensions, validateLogoDimensions, validateLogoFile } from "@/lib/validations/logo";
import { analyzeLogoFile } from "@/services/brand-analysis";
import { createClient } from "@/lib/supabase/client";
import { deleteLogo, logoPathFromPublicUrl, replaceLogo } from "@/services/storage-service";
import { updateBrandProfile, clearBrandLogo } from "@/services/brand-service";
import type { BrandRecommendation } from "@/types/brand";
import { LogoCropDialog } from "@/features/brand-studio/logo-crop-dialog";

export interface LogoSectionProps {
  userId: string;
  logoUrl: string | null;
  onLogoUrlChange: (url: string | null) => void;
  onRecommendation: (recommendation: BrandRecommendation) => void;
}

export function LogoSection({ userId, logoUrl, onLogoUrlChange, onRecommendation }: LogoSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isCropOpen, setIsCropOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  async function handleFileSelected(file: File) {
    const typeAndSize = validateLogoFile(file);
    if (!typeAndSize.valid) {
      toast.error(typeAndSize.errorMessage ?? "That file can't be used as a logo.");
      return;
    }

    try {
      const dimensions = await readImageDimensions(file);
      const dimensionCheck = validateLogoDimensions(dimensions.width, dimensions.height);
      if (!dimensionCheck.valid) {
        toast.error(dimensionCheck.errorMessage ?? "That image size can't be used as a logo.");
        return;
      }
    } catch {
      toast.error("Couldn't read that image. Please try a different file.");
      return;
    }

    setPendingFile(file);
    setIsCropOpen(true);
  }

  async function handleCropped(blob: Blob) {
    setIsCropOpen(false);
    setIsProcessing(true);

    try {
      const croppedFile = new File([blob], "logo.png", { type: "image/png" });
      const supabase = createClient();
      const previousPath = logoUrl ? logoPathFromPublicUrl(logoUrl) : null;

      const [uploadResult] = await Promise.all([
        replaceLogo(supabase, userId, croppedFile, previousPath),
        analyzeLogoFile(croppedFile)
          .then(onRecommendation)
          .catch(() => {
            // Brand matching is a non-critical enhancement — logo upload proceeds regardless.
          }),
      ]);

      if (uploadResult.error) {
        toast.error(uploadResult.error.message || "Couldn't upload that logo. Please try again.");
        return;
      }

      const persistResult = await updateBrandProfile(supabase, userId, {
        logoUrl: uploadResult.data.publicUrl,
      });
      if (persistResult.error) {
        toast.error("Logo uploaded, but couldn't be saved to your brand profile.");
        return;
      }

      onLogoUrlChange(uploadResult.data.publicUrl);
      toast.success("Logo updated.");
    } finally {
      setIsProcessing(false);
      setPendingFile(null);
    }
  }

  async function handleUrlImport() {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
    } catch {
      toast.error("Enter a valid image URL.");
      return;
    }

    setIsProcessing(true);
    try {
      const supabase = createClient();
      const result = await updateBrandProfile(supabase, userId, { logoUrl: trimmed });
      if (result.error) {
        toast.error("Couldn't save that logo URL. Please try again.");
        return;
      }
      onLogoUrlChange(trimmed);
      setUrlDraft("");
      setShowUrlInput(false);
      toast.success("Logo updated from URL.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleDelete() {
    setShowDeleteConfirm(false);
    setIsProcessing(true);
    try {
      const supabase = createClient();
      const path = logoUrl ? logoPathFromPublicUrl(logoUrl) : null;
      if (path) await deleteLogo(supabase, path);

      const result = await clearBrandLogo(supabase, userId);
      if (result.error) {
        toast.error("Couldn't remove the logo. Please try again.");
        return;
      }
      onLogoUrlChange(null);
      toast.success("Logo removed.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label>Logo</Label>
        {logoUrl ? (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={isProcessing}
            className="flex items-center gap-1 text-xs font-medium text-destructive hover:underline disabled:pointer-events-none disabled:opacity-40"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </button>
        ) : null}
      </div>

      <div
        className={cn(
          "flex items-center gap-3 rounded-md border border-dashed border-border p-3",
          logoUrl && "border-solid",
        )}
      >
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background-secondary">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- user-provided logo preview
            <img src={logoUrl} alt="Brand logo preview" className="h-full w-full object-cover" />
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
            disabled={isProcessing}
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
          <Button type="button" size="sm" onClick={() => void handleUrlImport()} disabled={isProcessing}>
            Import
          </Button>
        </div>
      ) : null}

      <p className="text-xs text-foreground-muted">PNG, JPG, WEBP, or SVG. Up to 5MB.</p>

      <LogoCropDialog
        open={isCropOpen}
        onOpenChange={(open) => {
          setIsCropOpen(open);
          if (!open) setPendingFile(null);
        }}
        file={pendingFile}
        onCropped={(blob) => void handleCropped(blob)}
      />

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your logo?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes your logo from every future design. Existing saved designs keep their own copy
              of the layout and won&apos;t change.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleDelete()}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
