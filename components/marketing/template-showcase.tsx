"use client";

import { useRouter } from "next/navigation";

import type { Template } from "@/constants/templates";
import { TemplateCard } from "@/components/templates/TemplateCard";

export interface TemplateShowcaseProps {
  templates: Template[];
}

/**
 * Landing-page template gallery. Thin client wrapper around `TemplateCard`
 * so selecting a template can navigate straight into the generator
 * pre-loaded with that template.
 */
export function TemplateShowcase({ templates }: TemplateShowcaseProps) {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          onSelect={(selected) => router.push(`/generator?template=${selected.id}`)}
        />
      ))}
    </div>
  );
}
