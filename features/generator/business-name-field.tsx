"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGeneratorStore } from "@/features/generator/generator-store";

export interface BusinessNameFieldProps {
  /** Business name becomes required once an account exists, per the PRD; anonymous users may skip it. */
  isAuthenticated: boolean;
}

export function BusinessNameField({ isAuthenticated }: BusinessNameFieldProps) {
  const businessName = useGeneratorStore((state) => state.businessName);
  const setBusinessName = useGeneratorStore((state) => state.setBusinessName);
  const showRequiredError = isAuthenticated && businessName.trim().length === 0;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor="generator-business-name">Business Name</Label>
        <span className="text-xs text-foreground-muted">
          {isAuthenticated ? "Required" : "Optional"}
        </span>
      </div>
      <Input
        id="generator-business-name"
        type="text"
        placeholder="e.g. Lumière Studio"
        value={businessName}
        onChange={(event) => setBusinessName(event.target.value)}
        maxLength={120}
        aria-invalid={showRequiredError}
        aria-describedby="generator-business-name-help"
      />
      <p
        id="generator-business-name-help"
        className={`text-xs ${showRequiredError ? "text-destructive" : "text-foreground-muted"}`}
      >
        {showRequiredError
          ? "Add your business name before saving this design."
          : "Shown on your card and used to name exported files."}
      </p>
    </div>
  );
}
