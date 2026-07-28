import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";

import { MarketingShell } from "@/components/layout/marketing-shell";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { RESOURCE_ARTICLES } from "@/constants/resources";

/**
 * PRD "Resources Page": educational content that establishes authority.
 * Static, evergreen guides — no ads, no comments, no engagement metrics.
 */
export function ResourcesListView() {
  return (
    <MarketingShell>
      <div className="container-landing mx-auto flex max-w-[1400px] flex-col gap-10 py-10">
        <PageHeader
          title="Resources"
          description="Practical guides on getting more Google reviews, review card placement, and beauty business marketing — written for salons, spas, and clinics."
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {RESOURCE_ARTICLES.map((article) => (
            <Link
              key={article.slug}
              href={`/resources/${article.slug}`}
              className="group flex flex-col gap-4 rounded-lg border border-border bg-card p-6 shadow-soft-xs transition-all duration-150 ease-out hover:-translate-y-0.5 hover:shadow-soft-md"
            >
              <Badge variant="secondary" className="self-start">
                {article.category}
              </Badge>
              <div className="flex flex-1 flex-col gap-2">
                <h2 className="font-serif text-xl leading-snug text-foreground">{article.title}</h2>
                <p className="text-sm leading-relaxed text-foreground-secondary">{article.excerpt}</p>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-foreground-muted">
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {article.readTimeMinutes} min read
                </span>
                <span className="flex items-center gap-1 font-medium text-foreground transition-transform duration-150 group-hover:translate-x-0.5">
                  Read <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </MarketingShell>
  );
}
