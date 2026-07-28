import * as React from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface LoadingStateProps extends React.ComponentProps<"div"> {
  message?: string;
  /** Renders skeleton placeholder rows instead of a spinner, for content-shaped loading. */
  variant?: "spinner" | "skeleton";
  /** Number of skeleton rows to render when `variant="skeleton"`. */
  rows?: number;
}

/**
 * Meaningful loading indicator. Per the PRD, every asynchronous action must
 * show progress and never leave the user looking at a blank page.
 */
function LoadingState({
  message = "Loading…",
  variant = "spinner",
  rows = 3,
  className,
  ...props
}: LoadingStateProps) {
  if (variant === "skeleton") {
    return (
      <div
        role="status"
        aria-label={message}
        data-slot="loading-state"
        className={cn("flex flex-col gap-3", className)}
        {...props}
      >
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
        <span className="sr-only">{message}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      data-slot="loading-state"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-center",
        className,
      )}
      {...props}
    >
      <Loader2 className="size-5 animate-spin text-foreground-secondary" aria-hidden="true" />
      <p className="text-sm text-foreground-secondary">{message}</p>
    </div>
  );
}

export { LoadingState };
