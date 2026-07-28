"use client";

import { PageHeader } from "@/components/common/page-header";
import { QuickActions } from "@/features/dashboard/quick-actions";
import { RecentDesignsSection } from "@/features/dashboard/recent-designs-section";
import { BrandStatusCard } from "@/features/dashboard/brand-status-card";
import { ResourcesTeaser } from "@/features/dashboard/resources-teaser";
import { useDesignExport } from "@/features/designs/use-design-export";
import type { BrandProfile } from "@/types/brand";
import type { SavedDesign } from "@/types/design";
import type { AuthUser } from "@/types/auth";

export interface DashboardViewProps {
  user: AuthUser;
  brandProfile: BrandProfile | null;
  designs: SavedDesign[];
}

function firstName(email: string | null): string {
  if (!email) return "there";
  const localPart = email.split("@")[0];
  return localPart.charAt(0).toUpperCase() + localPart.slice(1);
}

export function DashboardView({ user, brandProfile, designs }: DashboardViewProps) {
  const businessName = brandProfile?.businessName ?? "";
  const { exportStage, isExporting, download } = useDesignExport(user.id);

  function handleDownloadPrevious() {
    const mostRecent = designs[0];
    if (!mostRecent) return;
    download(mostRecent, businessName, "pdf");
  }

  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        title={`Welcome back, ${firstName(user.email)}`}
        description={
          businessName
            ? `Here's what's happening with ${businessName}.`
            : "Here's your quick access to everything you need."
        }
      />

      <section className="flex flex-col gap-5" aria-labelledby="quick-actions-heading">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-foreground-muted uppercase">Workspace</p>
            <h2 id="quick-actions-heading" className="mt-1 text-lg font-semibold tracking-[-0.02em] text-foreground">
              Create something beautiful
            </h2>
          </div>
          <span className="hidden rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground-secondary sm:inline-flex">
            {designs.length} {designs.length === 1 ? "saved design" : "saved designs"}
          </span>
        </div>
        <QuickActions
          hasDesigns={designs.length > 0}
          isDownloading={isExporting}
          onDownloadPrevious={handleDownloadPrevious}
        />
      </section>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-foreground-muted uppercase">Library</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold tracking-[-0.02em] text-foreground">Recent designs</h2>
          </div>
          <RecentDesignsSection designs={designs} businessName={businessName} />
        </div>

        <aside className="flex flex-col gap-5 lg:pt-7" aria-label="Brand workspace details">
          <BrandStatusCard brandProfile={brandProfile} />
          <ResourcesTeaser />
        </aside>
      </div>

      {exportStage}
    </div>
  );
}
