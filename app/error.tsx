"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Keep diagnostics in the browser console without exposing implementation details in the UI.
    console.error("Unhandled route error", error);
  }, [error]);

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-6 text-foreground">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-foreground-muted uppercase">Something went wrong</p>
        <h1 className="font-serif text-4xl font-semibold tracking-[-0.03em]">Let&apos;s get you back on track.</h1>
        <p className="leading-relaxed text-foreground-secondary">Please try the page again. If the issue continues, contact support.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={reset}>Try again</Button>
          <Button asChild variant="secondary"><Link href="/">Back home</Link></Button>
        </div>
      </div>
    </main>
  );
}
