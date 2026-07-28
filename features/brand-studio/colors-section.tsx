"use client";

import { useState } from "react";
import { Controller, type Control } from "react-hook-form";
import { Sparkles } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { isValidHexColor } from "@/utils/color";
import { analyzeBrandImage } from "@/services/brand-analysis";
import type { BrandColors, BrandRecommendation } from "@/types/brand";
import type { BrandProfileFormInput } from "@/lib/validations/brand";

const COLOR_FIELDS: ReadonlyArray<{ key: keyof BrandColors; label: string; hint: string }> = [
  { key: "primary", label: "Primary", hint: "Your main brand color" },
  { key: "secondary", label: "Secondary", hint: "Supporting accents" },
  { key: "accent", label: "Accent", hint: "Highlights & call-to-action" },
  { key: "neutral", label: "Neutral", hint: "Card background" },
  { key: "text", label: "Text", hint: "Headline & body copy" },
  { key: "qr", label: "QR Code", hint: "Scan module color" },
  { key: "border", label: "Border", hint: "Card outline" },
];

export interface ColorsSectionProps {
  control: Control<BrandProfileFormInput>;
  logoUrl: string | null;
  onRecommendation: (recommendation: BrandRecommendation) => void;
}

/** Loads a same-origin-or-CORS-enabled image so its pixels can be read for extraction. */
function loadImageForAnalysis(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load the logo image."));
    image.src = url;
  });
}

export function ColorsSection({ control, logoUrl, onRecommendation }: ColorsSectionProps) {
  const [isExtracting, setIsExtracting] = useState(false);

  async function handleExtract() {
    if (!logoUrl) return;
    setIsExtracting(true);
    try {
      const image = await loadImageForAnalysis(logoUrl);
      const recommendation = analyzeBrandImage(image);
      onRecommendation(recommendation);
    } catch {
      toast.error("Couldn't analyze this logo for colors. It may be hosted somewhere that blocks image analysis.");
    } finally {
      setIsExtracting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-foreground">Brand Colors</h2>
          <p className="text-sm text-foreground-secondary">
            The seven colors used across every card you generate.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => void handleExtract()}
          disabled={!logoUrl || isExtracting}
          isLoading={isExtracting}
        >
          <Sparkles className="size-3.5" aria-hidden="true" />
          Extract From Logo
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {COLOR_FIELDS.map(({ key, label, hint }) => (
          <Controller
            key={key}
            control={control}
            name={`colors.${key}`}
            render={({ field, fieldState }) => {
              const valid = isValidHexColor(field.value);
              return (
                <div className="flex flex-col gap-1">
                  <Label htmlFor={`brand-color-${key}`}>{label}</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label={`${label} color picker`}
                      value={valid ? field.value : "#000000"}
                      onChange={(event) => field.onChange(event.target.value)}
                      className="size-11 shrink-0 cursor-pointer rounded-sm border border-input bg-transparent p-0.5"
                    />
                    <Input
                      id={`brand-color-${key}`}
                      type="text"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      className={cn("h-11 text-sm", fieldState.error && "border-destructive")}
                      spellCheck={false}
                      maxLength={7}
                      aria-invalid={Boolean(fieldState.error)}
                    />
                  </div>
                  <span className="text-xs text-foreground-muted">
                    {fieldState.error?.message ?? hint}
                  </span>
                </div>
              );
            }}
          />
        ))}
      </div>
    </div>
  );
}
