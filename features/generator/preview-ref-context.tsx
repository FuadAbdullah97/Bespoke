"use client";

import { createContext, useContext, type RefObject } from "react";

/**
 * Shares the live preview's DOM node between the right panel (where it's
 * rendered) and the left panel's Export Options / Save Design actions
 * (where it's captured), without prop-drilling through every section.
 */
const PreviewRefContext = createContext<RefObject<HTMLDivElement | null> | null>(null);

export function PreviewRefProvider({
  refObject,
  children,
}: {
  refObject: RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  return <PreviewRefContext.Provider value={refObject}>{children}</PreviewRefContext.Provider>;
}

export function usePreviewRef(): RefObject<HTMLDivElement | null> {
  const context = useContext(PreviewRefContext);
  if (!context) {
    throw new Error("usePreviewRef must be used within a PreviewRefProvider");
  }
  return context;
}
