import Link from "next/link";
import { Check, Palette } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DEFAULT_BRAND_COLORS } from "@/constants/design-defaults";
import type { BrandProfile } from "@/types/brand";

export interface BrandStatusCardProps {
  brandProfile: BrandProfile | null;
}

interface ChecklistItem {
  label: string;
  complete: boolean;
}

function isPaletteCustomized(brandProfile: BrandProfile): boolean {
  return (Object.keys(DEFAULT_BRAND_COLORS) as Array<keyof typeof DEFAULT_BRAND_COLORS>).some(
    (key) => brandProfile.colors[key] !== DEFAULT_BRAND_COLORS[key],
  );
}

function buildChecklist(brandProfile: BrandProfile | null): ChecklistItem[] {
  return [
    { label: "Business name", complete: Boolean(brandProfile?.businessName) },
    { label: "Logo uploaded", complete: Boolean(brandProfile?.logoUrl) },
    { label: "Brand colors", complete: Boolean(brandProfile && isPaletteCustomized(brandProfile)) },
    { label: "Google review link", complete: Boolean(brandProfile?.reviewLink) },
  ];
}

export function BrandStatusCard({ brandProfile }: BrandStatusCardProps) {
  const checklist = buildChecklist(brandProfile);
  const completedCount = checklist.filter((item) => item.complete).length;
  const percent = Math.round((completedCount / checklist.length) * 100);
  const isComplete = completedCount === checklist.length;

  return (
    <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 shadow-soft-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-md bg-secondary">
            <Palette className="size-3.5 text-foreground" aria-hidden="true" />
          </span>
          <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground">Brand status</h3>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-foreground-secondary">{percent}%</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="flex flex-col gap-2.5">
        {checklist.map((item) => (
          <li key={item.label} className="flex items-center gap-2.5 text-sm">
            <span
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded-full border",
                item.complete ? "border-success bg-success/10 text-success" : "border-border text-transparent",
              )}
            >
              <Check className="size-2.5" aria-hidden="true" />
            </span>
            <span className={item.complete ? "text-foreground" : "text-foreground-secondary"}>
              {item.label}
            </span>
          </li>
        ))}
      </ul>

      <Button asChild variant="secondary" size="sm" className="mt-1 w-full">
        <Link href="/generator">Create a Card</Link>
      </Button>
    </section>
  );
}
