"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Link2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGeneratorStore } from "@/features/generator/generator-store";
import { validateReviewUrlValue } from "@/features/generator/validation";

/**
 * Review link input. Accepts any valid http(s) URL for now.
 * Google-only host checks are disabled via `ENFORCE_GOOGLE_REVIEW_URL`.
 */
export function ReviewUrlField() {
  const reviewUrl = useGeneratorStore((state) => state.reviewUrl);
  const setReviewUrl = useGeneratorStore((state) => state.setReviewUrl);
  const [touched, setTouched] = useState(false);

  const validation = useMemo(() => validateReviewUrlValue(reviewUrl), [reviewUrl]);
  const showError = touched && validation.state === "invalid";
  const showSuccess = validation.state === "valid";

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="generator-review-url">Review Link</Label>
      <div className="relative">
        <Link2
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-foreground-muted"
          aria-hidden="true"
        />
        <Input
          id="generator-review-url"
          type="url"
          inputMode="url"
          placeholder="https://…"
          value={reviewUrl}
          onChange={(event) => setReviewUrl(event.target.value)}
          onBlur={() => setTouched(true)}
          className={cn("pl-10 pr-10", showError && "border-destructive focus-visible:ring-destructive/30")}
          aria-invalid={showError}
          aria-describedby="generator-review-url-help"
        />
        {showSuccess ? (
          <CheckCircle2
            className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-success"
            aria-hidden="true"
          />
        ) : null}
        {showError ? (
          <AlertCircle
            className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-destructive"
            aria-hidden="true"
          />
        ) : null}
      </div>

      <p
        id="generator-review-url-help"
        role={showError ? "alert" : undefined}
        className={cn(
          "text-xs",
          showError ? "text-destructive" : showSuccess ? "text-success" : "text-foreground-muted",
        )}
      >
        {showError
          ? validation.state === "invalid"
            ? validation.message
            : ""
          : showSuccess
            ? "Looks good — this link will be encoded in your QR code."
            : "Paste any review link (Google, or another URL)."}
      </p>
    </div>
  );
}
