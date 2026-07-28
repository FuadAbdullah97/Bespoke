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
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/constants/templates";
import type { BrandProfileFormInput } from "@/lib/validations/brand";

const NONE_VALUE = "__none__";

export interface PreferredTemplateSectionProps {
  control: Control<BrandProfileFormInput>;
}

/** PRD "Preferred Template": the default template pre-selected in the generator once a brand is set up. */
export function PreferredTemplateSection({ control }: PreferredTemplateSectionProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-medium text-foreground">Preferred Template</h2>
        <p className="text-sm text-foreground-secondary">
          Pre-selected automatically whenever you start a new design.
        </p>
      </div>

      <Controller
        control={control}
        name="preferredTemplateId"
        render={({ field }) => (
          <div className="flex flex-col gap-1.5 sm:max-w-sm">
            <Label htmlFor="brand-preferred-template">Template</Label>
            <Select
              value={field.value ?? NONE_VALUE}
              onValueChange={(value) => field.onChange(value === NONE_VALUE ? null : value)}
            >
              <SelectTrigger id="brand-preferred-template">
                <SelectValue placeholder="No preference" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE_VALUE}>No preference</SelectItem>
                {TEMPLATE_CATEGORIES.map((category) => {
                  const templatesInCategory = TEMPLATES.filter((t) => t.category === category.value);
                  if (templatesInCategory.length === 0) return null;
                  return templatesInCategory.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name} · {category.label}
                    </SelectItem>
                  ));
                })}
              </SelectContent>
            </Select>
          </div>
        )}
      />
    </div>
  );
}
