"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BrandProfileFormInput } from "@/lib/validations/brand";

export interface ReviewLinkSectionProps {
  register: UseFormRegister<BrandProfileFormInput>;
  errors: FieldErrors<BrandProfileFormInput>;
}

export function ReviewLinkSection({ register, errors }: ReviewLinkSectionProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-medium text-foreground">Saved Review Link</h2>
        <p className="text-sm text-foreground-secondary">
          Your Google Business Profile&apos;s &ldquo;Get more reviews&rdquo; link — reused automatically
          for every new design.
        </p>
      </div>

      <div className="flex flex-col gap-1.5 sm:max-w-lg">
        <Label htmlFor="brand-review-link">Google review link</Label>
        <Input
          id="brand-review-link"
          placeholder="https://g.page/r/your-business/review"
          aria-invalid={Boolean(errors.reviewLink)}
          aria-describedby={errors.reviewLink ? "brand-review-link-error" : undefined}
          {...register("reviewLink")}
        />
        {errors.reviewLink ? (
          <p id="brand-review-link-error" className="text-xs text-destructive">
            {errors.reviewLink.message}
          </p>
        ) : null}
      </div>
    </div>
  );
}
