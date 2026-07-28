import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Calm, focused shell for every authentication screen (PRD "Authentication
 * Screen": "The page should feel calm and professional."). Deliberately
 * excludes the primary app navigation — there is nothing to navigate to
 * until the user is signed in.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background-secondary px-6 py-16">
      <Link
        href="/"
        className="font-serif text-2xl tracking-tight text-foreground transition-opacity hover:opacity-80"
      >
        Bespoke
      </Link>

      <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-soft-lg">
        {children}
      </div>

      <p className="max-w-sm text-center text-xs text-foreground-muted">
        By continuing, you agree to Bespoke&apos;s{" "}
        <Link href="/privacy" className="underline-offset-4 hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
