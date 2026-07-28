import * as React from "react";

import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        className={cn(
          "flex h-11 w-full min-w-0 rounded-sm border border-input bg-background px-3.5 py-2 text-base text-foreground",
          "shadow-soft-xs transition-colors duration-150 ease-out",
          "placeholder:text-foreground-muted",
          "selection:bg-primary selection:text-primary-foreground",
          "file:mr-3 file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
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
Input.displayName = "Input";

export { Input };
