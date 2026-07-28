import type { Metadata } from "next";

import { GeneratorView } from "@/features/generator/generator-view";

export const metadata: Metadata = {
  title: "Generator — Bespoke",
  description: "Create a premium, print-ready Google Review QR card in seconds. No account required.",
};

interface GeneratorPageProps {
  searchParams: Promise<{ template?: string | string[] }>;
}

export default async function GeneratorPage({ searchParams }: GeneratorPageProps) {
  const resolvedParams = await searchParams;
  const templateParam = Array.isArray(resolvedParams.template)
    ? resolvedParams.template[0]
    : resolvedParams.template;

  return <GeneratorView initialTemplateId={templateParam} />;
}
