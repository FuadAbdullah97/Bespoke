"use client";

import { Controller, type Control } from "react-hook-form";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TEMPLATE_STYLES } from "@/constants/templates";
import type { BrandProfileFormInput } from "@/lib/validations/brand";

export interface TypographySectionProps {
  control: Control<BrandProfileFormInput>;
}

/**
 * PRD "Typography recommendation": a stored brand-wide typography
 * personality, normally set once via "Apply Recommendations" from AI Brand
 * Matching but always editable here.
 */
export function TypographySection({ control }: TypographySectionProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-medium text-foreground">Typography</h2>
        <p className="text-sm text-foreground-secondary">
          The typographic personality that best fits your brand.
        </p>
      </div>

      <Controller
        control={control}
        name="typography"
        render={({ field }) => (
          <div className="flex flex-col gap-1.5 sm:max-w-xs">
            <Label htmlFor="brand-typography">Style</Label>
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="brand-typography">
                <SelectValue placeholder="Select a typography style" />
              </SelectTrigger>
              <SelectContent>
                {TEMPLATE_STYLES.map((style) => (
                  <SelectItem key={style.value} value={style.value}>
                    {style.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      />
    </div>
  );
}
