"use client";

import { Toaster as SonnerToaster, type ToasterProps } from "sonner";

/**
 * Application-wide toast host. Mount once near the root layout.
 *
 * Styling is mapped to the design system tokens (light mode only, soft
 * elevation, no gradients) rather than sonner's default theme.
 */
function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      theme="light"
      position="bottom-right"
      duration={4000}
      gap={12}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast rounded-md border border-border bg-card text-card-foreground shadow-soft-lg",
          title: "text-sm font-medium text-foreground",
          description: "text-sm text-foreground-secondary",
          actionButton:
            "rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground",
          cancelButton:
            "rounded-sm bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground",
          closeButton: "border border-border bg-card text-foreground-secondary",
          success: "[&_[data-icon]]:text-success",
          error: "[&_[data-icon]]:text-destructive",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
export { toast } from "sonner";
