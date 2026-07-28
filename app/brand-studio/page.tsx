import type { Metadata } from "next";
import Link from "next/link";

import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Brand Studio — Bespoke",
  description: "Manage your logo, colors, and brand identity.",
};

export default function BrandStudioPage() {
  return (
    <AppShell>
      <section className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex max-w-lg flex-col items-center gap-4">
          <span className="rounded-full border border-[#C4A574]/40 bg-[#C4A574]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#C4A574] uppercase">
            Coming in v2
          </span>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Brand Studio
          </h1>
          <p className="text-sm leading-relaxed text-foreground-secondary sm:text-base">
            Automatic brand kit syncing is planned for our v2 release. In v1, you can customize your logo, colors, and business info directly inside the card generator.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button asChild><Link href="/generator">Open Card Generator</Link></Button>
            <Button asChild variant="secondary"><Link href="/dashboard">Go to Dashboard</Link></Button>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
