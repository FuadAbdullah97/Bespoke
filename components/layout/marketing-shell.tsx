import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export interface MarketingShellProps {
  children: ReactNode;
  /** When true, content sits under a transparent header (homepage hero). */
  immersive?: boolean;
}

/**
 * Wraps every public marketing page: fixed `SiteHeader`, full-bleed content
 * (each section manages its own max-width container), and the shared
 * footer.
 */
export function MarketingShell({ children, immersive = false }: MarketingShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader immersive={immersive} />
      <main className={cn("flex-1", immersive ? "pt-0" : "pt-20")}>{children}</main>
      <SiteFooter />
    </div>
  );
}
