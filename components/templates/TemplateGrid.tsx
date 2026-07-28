"use client";

import { useEffect, useMemo, useState } from "react";

import { cn } from "@/lib/utils";
import { TEMPLATES, type Template } from "@/constants/templates";
import { TemplateCard } from "@/components/templates/TemplateCard";
import {
  DEFAULT_TEMPLATE_FILTERS,
  TemplateFilters,
  type TemplateFiltersValue,
} from "@/components/templates/TemplateFilters";

const FAVORITES_STORAGE_KEY = "bespoke:favorite-template-ids";

function readStoredFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : [];
  } catch {
    return [];
  }
}

function writeStoredFavorites(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage may be unavailable (private browsing, quota, etc). Favoriting is non-critical.
  }
}

export interface TemplateGridProps {
  /** Template pool to display. Defaults to the full catalog. */
  templates?: Template[];
  selectedTemplateId?: string;
  onSelectTemplate?: (template: Template) => void;
  /** Whether the current user can unlock premium templates. Defaults to false (anonymous). */
  hasPremiumAccess?: boolean;
  /** Provide to control favorites externally; otherwise persisted to localStorage automatically. */
  favoriteIds?: string[];
  onToggleFavorite?: (template: Template) => void;
  previewBusinessName?: string;
  previewReviewUrl?: string;
  className?: string;
}

export function TemplateGrid({
  templates = TEMPLATES,
  selectedTemplateId,
  onSelectTemplate,
  hasPremiumAccess = false,
  favoriteIds: controlledFavoriteIds,
  onToggleFavorite: controlledOnToggleFavorite,
  previewBusinessName,
  previewReviewUrl,
  className,
}: TemplateGridProps) {
  const [filters, setFilters] = useState<TemplateFiltersValue>(DEFAULT_TEMPLATE_FILTERS);
  const [localFavoriteIds, setLocalFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    setLocalFavoriteIds(readStoredFavorites());
  }, []);

  const favoriteIds = controlledFavoriteIds ?? localFavoriteIds;

  function toggleFavorite(template: Template) {
    if (controlledOnToggleFavorite) {
      controlledOnToggleFavorite(template);
      return;
    }
    setLocalFavoriteIds((previous) => {
      const next = previous.includes(template.id)
        ? previous.filter((id) => id !== template.id)
        : [...previous, template.id];
      writeStoredFavorites(next);
      return next;
    });
  }

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      if (filters.category !== "all" && template.category !== filters.category) return false;
      if (filters.style !== "all" && template.style !== filters.style) return false;
      if (filters.premium === "free" && template.isPremium) return false;
      if (filters.premium === "premium" && !template.isPremium) return false;
      if (filters.favoritesOnly && !favoriteIds.includes(template.id)) return false;
      return true;
    });
  }, [templates, filters, favoriteIds]);

  // Favorites surface first, per product guidance, to speed up repeat workflows.
  const sortedTemplates = useMemo(() => {
    return [...filteredTemplates].sort((a, b) => {
      const aFavorite = favoriteIds.includes(a.id) ? 1 : 0;
      const bFavorite = favoriteIds.includes(b.id) ? 1 : 0;
      return bFavorite - aFavorite;
    });
  }, [filteredTemplates, favoriteIds]);

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      <TemplateFilters value={filters} onChange={setFilters} favoritesCount={favoriteIds.length} />

      {sortedTemplates.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-lg)] border border-dashed border-border py-20 text-center">
          <p className="font-serif text-2xl text-foreground">No templates match these filters</p>
          <p className="text-sm text-foreground-secondary">Try clearing a filter to see more designs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sortedTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isSelected={template.id === selectedTemplateId}
              isFavorite={favoriteIds.includes(template.id)}
              isLocked={template.isPremium && !hasPremiumAccess}
              previewBusinessName={previewBusinessName}
              previewReviewUrl={previewReviewUrl}
              onSelect={onSelectTemplate}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
