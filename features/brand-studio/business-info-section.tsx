"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BrandProfileFormInput } from "@/lib/validations/brand";

export interface BusinessInfoSectionProps {
  register: UseFormRegister<BrandProfileFormInput>;
  errors: FieldErrors<BrandProfileFormInput>;
}

export function BusinessInfoSection({ register, errors }: BusinessInfoSectionProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-medium text-foreground">Business Information</h2>
        <p className="text-sm text-foreground-secondary">Shown on every card you generate.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="business-name">Business Name</Label>
          <Input
            id="business-name"
            aria-invalid={Boolean(errors.businessName)}
            aria-describedby={errors.businessName ? "business-name-error" : undefined}
            {...register("businessName")}
          />
          {errors.businessName ? (
            <p id="business-name-error" className="text-xs text-destructive">
              {errors.businessName.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="business-website">Website</Label>
          <Input
            id="business-website"
            placeholder="yourbusiness.com"
            aria-invalid={Boolean(errors.website)}
            aria-describedby={errors.website ? "business-website-error" : undefined}
            {...register("website")}
          />
          {errors.website ? (
            <p id="business-website-error" className="text-xs text-destructive">
              {errors.website.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="business-instagram">Instagram</Label>
          <Input
            id="business-instagram"
            placeholder="@yourbusiness"
            aria-invalid={Boolean(errors.instagram)}
            aria-describedby={errors.instagram ? "business-instagram-error" : undefined}
            {...register("instagram")}
          />
          {errors.instagram ? (
            <p id="business-instagram-error" className="text-xs text-destructive">
              {errors.instagram.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="business-phone">Phone</Label>
          <Input
            id="business-phone"
            type="tel"
            placeholder="(555) 123-4567"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "business-phone-error" : undefined}
            {...register("phone")}
          />
          {errors.phone ? (
            <p id="business-phone-error" className="text-xs text-destructive">
              {errors.phone.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="business-address">
            Address <span className="font-normal text-foreground-muted">(optional)</span>
          </Label>
          <Input id="business-address" placeholder="123 Main St, City, State" {...register("address")} />
        </div>
      </div>
    </div>
  );
}
