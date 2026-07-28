import * as React from "react";

import { cn } from "@/lib/utils";

export interface SectionHeaderProps extends React.ComponentProps<"div"> {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  actions?: React.ReactNode;
}

/**
 * Editorial section heading used across marketing pages (hero, benefits,
 * templates, how-it-works, features, FAQ, final CTA).
 */
function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
  actions,
  className,
  ...props
}: SectionHeaderProps) {
  return (
    <div
      data-slot="section-header"
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className,
      )}
      {...props}
    >
      <div className={cn("flex max-w-2xl flex-col gap-4", align === "center" && "items-center")}>
        {eyebrow ? (
          <span className="text-sm font-medium tracking-wide text-foreground-secondary uppercase">
            {eyebrow}
          </span>
        ) : null}
        <h2 className="font-serif text-3xl leading-tight text-foreground md:text-4xl">{title}</h2>
        {description ? (
          <p className="text-lg leading-relaxed text-foreground-secondary">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}

export { SectionHeader };
