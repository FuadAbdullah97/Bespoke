"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

import type { Template } from "@/constants/templates";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FeaturedTemplatesProps {
  templates: Template[];
}

function ShowcaseTile({
  template,
  onSelect,
}: {
  template: Template;
  onSelect: (template: Template) => void;
}) {
  const isLandscape = template.size.widthIn > template.size.heightIn;

  return (
    <motion.button
      type="button"
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onSelect(template)}
      className={cn(
        "group relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-[#1C1917]/10 text-left shadow-[0_6px_24px_rgba(28,25,23,0.04)] outline-none transition-all duration-300 hover:border-[#1C1917]/25 hover:shadow-[0_16px_40px_rgba(28,25,23,0.1)]",
        "focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2",
        "min-h-[380px] md:min-h-[460px]",
      )}
      style={{
        background:
          "radial-gradient(ellipse 95% 85% at 50% 35%, #F7F3EC 0%, #E8E2D6 100%)",
      }}
    >
      <div className="flex flex-1 items-center justify-center p-8 md:p-12">
        <div
          className={cn(
            "w-full transition-transform duration-500 group-hover:scale-[1.03]",
            isLandscape ? "max-w-[82%]" : "max-w-[58%]",
          )}
        >
          <TemplateRenderer
            template={template}
            businessName="Maison Belle"
            className="pointer-events-none shadow-[0_16px_40px_rgba(28,25,23,0.14)] transition-shadow duration-300 group-hover:shadow-[0_22px_50px_rgba(28,25,23,0.22)]"
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-[#1C1917]/08 bg-[#F2EDE3]/70 px-6 py-5 backdrop-blur-xs">
        <div className="min-w-0">
          <p className="truncate font-serif text-xl text-[#1C1917] md:text-2xl">{template.name}</p>
          <p className="mt-1 truncate text-xs font-medium tracking-wider text-[#1C1917]/60 uppercase">
            {template.category.replace("-", " ")}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-[#1C1917]/15 bg-white/80 px-4 py-2 text-xs font-semibold tracking-[0.12em] text-[#1C1917]/75 uppercase transition-all duration-200 group-hover:border-[#1C1917]/50 group-hover:bg-[#1C1917] group-hover:text-white">
          Use Layout →
        </span>
      </div>
    </motion.button>
  );
}

/** Editorial featured set — pristine, balanced 2x2 grid. */
export function FeaturedTemplates({ templates }: FeaturedTemplatesProps) {
  const router = useRouter();

  if (templates.length === 0) return null;

  function go(template: Template) {
    router.push(`/generator?template=${template.id}`);
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        {templates.slice(0, 4).map((template) => (
          <ShowcaseTile key={template.id} template={template} onSelect={go} />
        ))}
      </div>

      <div className="flex justify-start">
        <Button variant="secondary" size="lg" className="px-8 py-6 text-base" asChild>
          <Link href="/templates">Browse the full collection</Link>
        </Button>
      </div>
    </div>
  );
}
