import * as React from "react";

import { cn } from "@/lib/utils";

export interface PageHeaderProps extends React.ComponentProps<"div"> {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  breadcrumb?: React.ReactNode;
}

/**
 * Standard header for authenticated application pages: breadcrumb (optional),
 * title, description, and a slot for primary actions — used directly beneath
 * the top navigation per the PRD's global layout structure.
 */
function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      data-slot="page-header"
      className={cn(
        "flex flex-col gap-4 border-b border-border pb-8",
        "sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-2">
        {breadcrumb}
        <h1 className="font-serif text-3xl leading-[1.05] font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">{title}</h1>
        {description ? (
          <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}

export { PageHeader };
