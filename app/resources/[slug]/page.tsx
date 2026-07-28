import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RESOURCE_ARTICLES, getResourceArticleBySlug } from "@/constants/resources";
import { ResourceArticleView } from "@/features/resources/resource-article-view";

interface ResourceArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return RESOURCE_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ResourceArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getResourceArticleBySlug(slug);
  if (!article) return { title: "Resource Not Found" };
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function ResourceArticlePage({ params }: ResourceArticlePageProps) {
  const { slug } = await params;
  const article = getResourceArticleBySlug(slug);
  if (!article) notFound();

  return <ResourceArticleView article={article} />;
}
