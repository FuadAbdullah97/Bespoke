import Link from "next/link";

import { MarketingShell } from "@/components/layout/marketing-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <MarketingShell>
      <section className="container-landing flex min-h-[60vh] items-center justify-center py-20">
        <div className="flex max-w-xl flex-col items-center gap-5 text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-foreground-muted uppercase">404 Error</p>
          <h1 className="font-serif text-4xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
            Page Not Found
          </h1>
          <p className="max-w-md leading-relaxed text-foreground-secondary">
            The page you are looking for does not exist or has been moved. You can return to the homepage or open the card generator.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button asChild><Link href="/">Back to Homepage</Link></Button>
            <Button asChild variant="secondary"><Link href="/generator">Open Card Generator</Link></Button>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
