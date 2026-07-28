import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { RESOURCE_ARTICLES } from "@/constants/resources";

const TEASER_COUNT = 2;

/** PRD Dashboard "Latest Resources teaser" — a light pointer to the Resources section, not a full feed. */
export function ResourcesTeaser() {
  const featured = RESOURCE_ARTICLES.slice(0, TEASER_COUNT);

  return (
    <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 shadow-soft-sm">
      <div className="flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-md bg-secondary">
          <Sparkles className="size-3.5 text-foreground" aria-hidden="true" />
        </span>
        <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground">From resources</h3>
      </div>

      <ul className="flex flex-col gap-3">
        {featured.map((article) => (
          <li key={article.slug}>
            <Link
              href={`/resources/${article.slug}`}
              className="group flex flex-col gap-1 rounded-md p-2 -m-2 transition-colors duration-150 hover:bg-secondary"
            >
              <span className="text-sm font-medium text-foreground">{article.title}</span>
              <span className="line-clamp-2 text-xs text-foreground-secondary">{article.excerpt}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/resources"
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-foreground underline-offset-4 hover:underline"
      >
        Browse all resources
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </section>
  );
}
