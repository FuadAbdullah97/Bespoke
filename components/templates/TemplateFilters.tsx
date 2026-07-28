"use client";

import type { ReactNode } from "react";

import { Heart, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  TEMPLATE_CATEGORIES,
  TEMPLATE_STYLES,
  type TemplateCategory,
  type TemplateStyle,
} from "@/constants/templates";

export type TemplatePremiumFilter = "all" | "free" | "premium";

export interface TemplateFiltersValue {
  category: TemplateCategory | "all";
  style: TemplateStyle | "all";
  premium: TemplatePremiumFilter;
  favoritesOnly: boolean;
}

export const DEFAULT_TEMPLATE_FILTERS: TemplateFiltersValue = {
  category: "all",
  style: "all",
  premium: "all",
  favoritesOnly: false,
};

export interface TemplateFiltersProps {
  value: TemplateFiltersValue;
  onChange: (value: TemplateFiltersValue) => void;
  favoritesCount?: number;
  className?: string;
}

function FilterPill({
  isActive,
  onClick,
  children,
}: {
  isActive: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={cn(
        "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150",
        isActive
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-transparent text-foreground-secondary hover:border-foreground/40 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function TemplateFilters({ value, onChange, favoritesCount, className }: TemplateFiltersProps) {
  function update(partial: Partial<TemplateFiltersValue>) {
    onChange({ ...value, ...partial });
  }

  const hasActiveFilters =
    value.category !== "all" || value.style !== "all" || value.premium !== "all" || value.favoritesOnly;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => update({ favoritesOnly: !value.favoritesOnly })}
          aria-pressed={value.favoritesOnly}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150",
            value.favoritesOnly
              ? "border-[#B98374] bg-[#B98374] text-white"
              : "border-border bg-transparent text-foreground-secondary hover:border-foreground/40 hover:text-foreground",
          )}
        >
          <Heart className={cn("h-3.5 w-3.5", value.favoritesOnly && "fill-current")} />
          Favorites{typeof favoritesCount === "number" ? ` (${favoritesCount})` : ""}
        </button>

        <span className="mx-1 h-4 w-px shrink-0 bg-border" aria-hidden="true" />

        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-border p-1">
          {(
            [
              { value: "all", label: "All" },
              { value: "free", label: "Free" },
              { value: "premium", label: "Premium" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => update({ premium: option.value })}
              aria-pressed={value.premium === option.value}
              className={cn(
                "flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150",
                value.premium === option.value
                  ? "bg-foreground text-background"
                  : "text-foreground-secondary hover:text-foreground",
              )}
            >
              {option.value === "premium" ? <Sparkles className="h-3 w-3" /> : null}
              {option.label}
            </button>
          ))}
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={() => onChange({ category: "all", style: "all", premium: "all", favoritesOnly: false })}
            className="ml-auto shrink-0 text-xs font-medium text-foreground-secondary underline-offset-4 hover:text-foreground hover:underline"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <FilterPill isActive={value.category === "all"} onClick={() => update({ category: "all" })}>
          All Categories
        </FilterPill>
        {TEMPLATE_CATEGORIES.map((entry) => (
          <FilterPill
            key={entry.value}
            isActive={value.category === entry.value}
            onClick={() => update({ category: entry.value })}
          >
            {entry.label}
          </FilterPill>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <FilterPill isActive={value.style === "all"} onClick={() => update({ style: "all" })}>
          All Styles
        </FilterPill>
        {TEMPLATE_STYLES.map((entry) => (
          <FilterPill
            key={entry.value}
            isActive={value.style === entry.value}
            onClick={() => update({ style: entry.value })}
          >
            {entry.label}
          </FilterPill>
        ))}
      </div>
    </div>
  );
}
