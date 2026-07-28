import * as React from "react";

import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, rows = 4, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        data-slot="textarea"
        className={cn(
          "flex min-h-20 w-full resize-y rounded-sm border border-input bg-background px-3.5 py-2.5 text-base text-foreground",
          "shadow-soft-xs transition-colors duration-150 ease-out",
          "placeholder:text-foreground-muted",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:border-ring/50",
          "disabled:cursor-not-allowed disabled:opacity-40",
          "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/30",
          "md:text-sm",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
