"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { isValidHexColor } from "@/utils/color";
import { reviewUrlSchema } from "@/lib/validations/review-url";
import { TEMPLATES, getTemplateById } from "@/constants/templates";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import type { SavedDesign } from "@/types/design";

const hexColorSchema = z
  .string()
  .trim()
  .refine((value) => isValidHexColor(value), { message: "Enter a valid hex color." });

const editDesignSchema = z.object({
  name: z.string().trim().min(1, "Design name is required.").max(120, "Design name is too long."),
  templateId: z.string().min(1, "Choose a template."),
  reviewLink: reviewUrlSchema,
  headline: z.string().trim().max(80, "Headline is too long."),
  supportingText: z.string().trim().max(200, "Supporting text is too long."),
  callToAction: z.string().trim().max(40, "Call to action is too long."),
  neutral: hexColorSchema,
  text: hexColorSchema,
  accent: hexColorSchema,
  qrForeground: hexColorSchema,
});

export type EditDesignFormValues = z.infer<typeof editDesignSchema>;

export interface EditDesignDialogProps {
  design: SavedDesign | null;
  businessName: string;
  isSaving: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (designId: string, values: EditDesignFormValues) => Promise<void>;
}

function toFormValues(design: SavedDesign): EditDesignFormValues {
  return {
    name: design.name,
    templateId: design.templateId,
    reviewLink: design.reviewLink,
    headline: design.layoutSettings.content.headline,
    supportingText: design.layoutSettings.content.supportingText,
    callToAction: design.layoutSettings.content.callToAction,
    neutral: design.layoutSettings.colors.neutral,
    text: design.layoutSettings.colors.text,
    accent: design.layoutSettings.colors.accent,
    qrForeground: design.layoutSettings.qr.foregroundColor,
  };
}

const COLOR_FIELDS: ReadonlyArray<{ key: "neutral" | "text" | "accent" | "qrForeground"; label: string }> = [
  { key: "neutral", label: "Background" },
  { key: "text", label: "Text" },
  { key: "accent", label: "Accent" },
  { key: "qrForeground", label: "QR Code" },
];

export function EditDesignDialog({
  design,
  businessName,
  isSaving,
  onOpenChange,
  onSubmit,
}: EditDesignDialogProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<EditDesignFormValues>({
    resolver: zodResolver(editDesignSchema),
    defaultValues: design ? toFormValues(design) : undefined,
  });

  useEffect(() => {
    if (design) reset(toFormValues(design));
  }, [design, reset]);

  const values = watch();
  const template = getTemplateById(values.templateId) ?? (design ? getTemplateById(design.templateId) : undefined);

  async function handleFormSubmit(formValues: EditDesignFormValues) {
    if (!design) return;
    await onSubmit(design.id, formValues);
  }

  return (
    <Dialog open={Boolean(design)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Design</DialogTitle>
          <DialogDescription>Update this design&apos;s content, template, and colors.</DialogDescription>
        </DialogHeader>

        {design ? (
          <form
            onSubmit={handleSubmit(handleFormSubmit)}
            noValidate
            className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_220px]"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-design-name">Design Name</Label>
                <Input id="edit-design-name" {...register("name")} aria-invalid={Boolean(errors.name)} />
                {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
              </div>

              <Controller
                control={control}
                name="templateId"
                render={({ field }) => (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="edit-design-template">Template</Label>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="edit-design-template">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TEMPLATES.map((option) => (
                          <SelectItem key={option.id} value={option.id}>
                            {option.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              />

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-design-review-link">Google Review Link</Label>
                <Input
                  id="edit-design-review-link"
                  {...register("reviewLink")}
                  aria-invalid={Boolean(errors.reviewLink)}
                />
                {errors.reviewLink ? (
                  <p className="text-xs text-destructive">{errors.reviewLink.message}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-design-headline">Headline</Label>
                <Input id="edit-design-headline" {...register("headline")} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-design-supporting">Supporting Text</Label>
                <Textarea id="edit-design-supporting" rows={2} {...register("supportingText")} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-design-cta">Call To Action</Label>
                <Input id="edit-design-cta" {...register("callToAction")} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {COLOR_FIELDS.map(({ key, label }) => (
                  <Controller
                    key={key}
                    control={control}
                    name={key}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col gap-1">
                        <Label htmlFor={`edit-design-color-${key}`}>{label}</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            aria-label={`${label} color`}
                            value={isValidHexColor(field.value) ? field.value : "#000000"}
                            onChange={(event) => field.onChange(event.target.value)}
                            className="size-9 shrink-0 cursor-pointer rounded-sm border border-input bg-transparent p-0.5"
                          />
                          <Input
                            id={`edit-design-color-${key}`}
                            value={field.value}
                            onChange={field.onChange}
                            className={cn("h-9 text-sm", fieldState.error && "border-destructive")}
                            maxLength={7}
                            spellCheck={false}
                          />
                        </div>
                      </div>
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-foreground-secondary">Preview</span>
              <div className="overflow-hidden rounded-md bg-background-secondary p-3">
                {template ? (
                  <TemplateRenderer
                    template={template}
                    businessName={businessName}
                    reviewUrl={values.reviewLink}
                    headline={values.headline}
                    supporting={values.supportingText}
                    ctaText={values.callToAction}
                    logoUrl={design.layoutSettings.logoUrl ?? undefined}
                    colors={{ background: values.neutral, textColor: values.text, accentColor: values.accent }}
                    qrOptions={{ fgColor: values.qrForeground, bgColor: values.neutral }}
                    className="pointer-events-none"
                  />
                ) : null}
              </div>
            </div>

            <DialogFooter className="md:col-span-2">
              <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSaving}>
                Save Design
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
