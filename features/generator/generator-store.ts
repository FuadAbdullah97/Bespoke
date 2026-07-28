import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { BrandColors } from "@/types/brand";
import { FREE_TEMPLATES, getTemplateById } from "@/constants/templates";

export const GENERATOR_DRAFT_STORAGE_KEY = "bespoke:generator-draft";

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 3;
export const ZOOM_STEP = 0.1;
const DEFAULT_TEMPLATE_ID = FREE_TEMPLATES[0]?.id ?? "";

export type ZoomMode = "fit" | "actual" | "custom";

function clampZoom(value: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

/**
 * The persisted "draft design" — everything a user has configured before
 * saving an actual `SavedDesign`. Deliberately excludes anything sensitive
 * (auth tokens, session state) and excludes transient view preferences
 * (zoom, guide toggles) so those always reset to sensible defaults.
 */
export interface GeneratorDraft {
  reviewUrl: string;
  businessName: string;
  templateId: string;
  headline: string;
  supporting: string;
  colors: BrandColors | null;
  logoUrl: string | null;
}

export interface GeneratorState extends GeneratorDraft {
  zoom: number;
  zoomMode: ZoomMode;
  showSafeArea: boolean;
  showMargins: boolean;
  hasHydrated: boolean;

  setReviewUrl: (value: string) => void;
  setBusinessName: (value: string) => void;
  setTemplateId: (templateId: string) => void;
  setHeadline: (value: string) => void;
  setSupporting: (value: string) => void;
  setColors: (colors: BrandColors | null) => void;
  updateColor: (key: keyof BrandColors, value: string) => void;
  setLogoUrl: (logoUrl: string | null) => void;

  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setZoomMode: (mode: ZoomMode) => void;
  resetZoom: () => void;
  toggleSafeArea: () => void;
  toggleMargins: () => void;

  applyTemplateFromUrl: (templateId: string | null | undefined) => void;
  reset: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

const DEFAULT_DRAFT: GeneratorDraft = {
  reviewUrl: "",
  businessName: "",
  templateId: DEFAULT_TEMPLATE_ID,
  headline: "",
  supporting: "",
  colors: null,
  logoUrl: null,
};

export const useGeneratorStore = create<GeneratorState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_DRAFT,
      zoom: 1,
      zoomMode: "fit",
      showSafeArea: false,
      showMargins: false,
      hasHydrated: false,

      setReviewUrl: (value) => set({ reviewUrl: value }),
      setBusinessName: (value) => set({ businessName: value }),
      setTemplateId: (templateId) => set({ templateId }),
      setHeadline: (value) => set({ headline: value }),
      setSupporting: (value) => set({ supporting: value }),
      setColors: (colors) => set({ colors }),
      updateColor: (key, value) => {
        const current = get().colors;
        if (!current) return;
        set({ colors: { ...current, [key]: value } });
      },
      setLogoUrl: (logoUrl) => set({ logoUrl }),

      setZoom: (zoom) => set({ zoom: clampZoom(zoom), zoomMode: "custom" }),
      zoomIn: () => set((state) => ({ zoom: clampZoom(state.zoom + ZOOM_STEP), zoomMode: "custom" })),
      zoomOut: () => set((state) => ({ zoom: clampZoom(state.zoom - ZOOM_STEP), zoomMode: "custom" })),
      setZoomMode: (mode) => set({ zoomMode: mode }),
      resetZoom: () => set({ zoom: 1, zoomMode: "fit" }),
      toggleSafeArea: () => set((state) => ({ showSafeArea: !state.showSafeArea })),
      toggleMargins: () => set((state) => ({ showMargins: !state.showMargins })),

      applyTemplateFromUrl: (templateId) => {
        if (!templateId) return;
        if (!getTemplateById(templateId)) return;
        set({ templateId });
      },

      reset: () => set({ ...DEFAULT_DRAFT }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: GENERATOR_DRAFT_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        reviewUrl: state.reviewUrl,
        businessName: state.businessName,
        templateId: state.templateId,
        headline: state.headline,
        supporting: state.supporting,
        colors: state.colors,
        logoUrl: state.logoUrl,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && state.logoUrl?.startsWith("blob:")) {
          state.logoUrl = null;
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);
