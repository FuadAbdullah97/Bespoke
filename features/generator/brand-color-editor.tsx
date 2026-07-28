"use client";

import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { isValidHexColor } from "@/utils/color";
import { DEFAULT_BRAND_COLORS } from "@/constants/design-defaults";
import type { BrandColors } from "@/types/brand";
import { useGeneratorStore } from "@/features/generator/generator-store";

const COLOR_FIELDS: ReadonlyArray<{ key: keyof BrandColors; label: string; hint: string }> = [
  { key: "primary", label: "Primary", hint: "Main brand color" },
  { key: "accent", label: "Accent", hint: "Highlights & CTA" },
  { key: "neutral", label: "Neutral", hint: "Card background" },
  { key: "text", label: "Text", hint: "Headline & body" },
  { key: "qr", label: "QR Code", hint: "Scan module color" },
  { key: "secondary", label: "Secondary", hint: "Supporting accents" },
  { key: "border", label: "Border", hint: "Card outline" },
];

export function BrandColorEditor() {
  const colors = useGeneratorStore((state) => state.colors);
  const setColors = useGeneratorStore((state) => state.setColors);
  const updateColor = useGeneratorStore((state) => state.updateColor);

  const activeColors = colors ?? DEFAULT_BRAND_COLORS;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label>Brand Colors</Label>
        {colors ? (
          <button
            type="button"
            onClick={() => setColors(null)}
            className="flex items-center gap-1 text-xs font-medium text-foreground-secondary hover:text-foreground hover:underline"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset to template
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {COLOR_FIELDS.map(({ key, label, hint }) => {
          const value = activeColors[key];
          const valid = isValidHexColor(value);
          return (
            <div key={key} className="flex flex-col gap-1">
              <span className="text-xs font-medium text-foreground">{label}</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`${label} color picker`}
                  value={valid ? value : "#000000"}
                  onChange={(event) => {
                    if (!colors) setColors({ ...DEFAULT_BRAND_COLORS, [key]: event.target.value });
                    else updateColor(key, event.target.value);
                  }}
                  className="size-9 shrink-0 cursor-pointer rounded-sm border border-input bg-transparent p-0.5"
                />
                <Input
                  type="text"
                  value={value}
                  onChange={(event) => {
                    if (!colors) setColors({ ...DEFAULT_BRAND_COLORS, [key]: event.target.value });
                    else updateColor(key, event.target.value);
                  }}
                  className={cn("h-9 text-sm", !valid && "border-destructive")}
                  spellCheck={false}
                  maxLength={7}
                />
              </div>
              <span className="text-[11px] text-foreground-muted">{hint}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
