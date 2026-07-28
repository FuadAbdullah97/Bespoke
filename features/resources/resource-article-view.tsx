import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";

import { MarketingShell } from "@/components/layout/marketing-shell";
import { Badge } from "@/components/ui/badge";
import { RESOURCE_ARTICLES, type ResourceArticle } from "@/constants/resources";
import { formatDisplayDate } from "@/utils/format";

function ArticleContent({ article }: { article: ResourceArticle }) {
  return (
    <div className="flex flex-col gap-5">
      {article.content.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h2 key={index} className="mt-2 font-serif text-2xl text-foreground">
              {block.text}
            </h2>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-foreground-secondary">
              {block.items?.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
            </ul>
          );
        }
        return (
          <p key={index} className="leading-relaxed text-foreground-secondary">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

function RelatedArticles({ currentSlug }: { currentSlug: string }) {
  const related = RESOURCE_ARTICLES.filter((article) => article.slug !== currentSlug).slice(0, 3);
  if (related.length === 0) return null;

  return (
    <div className="flex flex-col gap-4 border-t border-border pt-8">
      <h3 className="text-sm font-medium tracking-wide text-foreground-secondary uppercase">
        More Resources
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {related.map((article) => (
          <Link
            key={article.slug}
            href={`/resources/${article.slug}`}
            className="group flex flex-col gap-2 rounded-lg border border-border p-4 transition-colors duration-150 hover:bg-accent"
          >
            <p className="text-sm font-medium text-foreground">{article.title}</p>
            <span className="flex items-center gap-1 text-xs font-medium text-foreground-secondary transition-transform duration-150 group-hover:translate-x-0.5">
              Read <ArrowRight className="size-3" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ResourceArticleView({ article }: { article: ResourceArticle }) {
  return (
    <MarketingShell>
      <div className="container-landing py-12 md:py-16">
        <article className="mx-auto flex max-w-[70ch] flex-col gap-8">
          <Link
            href="/resources"
            className="flex w-fit items-center gap-1.5 text-sm font-medium text-foreground-secondary transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All Resources
          </Link>

          <header className="flex flex-col gap-4 border-b border-border pb-8">
            <Badge variant="secondary" className="self-start">
              {article.category}
            </Badge>
            <h1 className="font-serif text-4xl leading-tight text-foreground">{article.title}</h1>
            <p className="text-lg leading-relaxed text-foreground-secondary">{article.excerpt}</p>
            <div className="flex items-center gap-4 text-xs text-foreground-muted">
              <span>{formatDisplayDate(article.publishedAt)}</span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden="true" />
                {article.readTimeMinutes} min read
              </span>
            </div>
          </header>

          <ArticleContent article={article} />

          <RelatedArticles currentSlug={article.slug} />
        </article>
      </div>
    </MarketingShell>
  );
}
