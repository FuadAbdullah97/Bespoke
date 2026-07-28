import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { SiteFooter } from "@/components/layout/site-footer";

export interface AppShellProps {
  children: ReactNode;
}

/**
 * Wraps every authenticated application page: fixed `AppHeader`, primary
 * content constrained to the 1440px app container, and the shared footer.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="container-app flex-1 pt-28 pb-20">{children}</main>
      <SiteFooter />
    </div>
  );
}
