import type { Metadata } from "next";
import Link from "next/link";

import { MarketingShell } from "@/components/layout/marketing-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description:
    "Bespoke helps beauty professionals create premium, print-ready Google Review materials.",
};

export default function AboutPage() {
  return (
    <MarketingShell>
      <article className="container-landing py-20">
        <div className="mx-auto flex max-w-[70ch] flex-col gap-10">
          <header className="flex flex-col gap-3 border-b border-border pb-10">
            <span className="text-sm font-medium tracking-wide text-foreground-secondary uppercase">
              About
            </span>
            <h1 className="font-serif text-4xl leading-tight text-foreground md:text-5xl">
              About Bespoke
            </h1>
          </header>

          <div className="flex flex-col gap-6 text-base leading-relaxed text-foreground-secondary">
            <p>
              Bespoke is a premium tool for beauty professionals — PMU artists, med spas,
              aesthetic clinics, and studios — to create elegant, print-ready Google Review
              materials in minutes.
            </p>
            <p>
              We are not a generic QR generator. Every template, layout, and export is designed
              so your clinic looks polished and trustworthy when clients scan to leave a review.
            </p>
            <p>
              Paste your review link, choose a design, personalize it with your brand, and
              download a high-quality PDF, PNG, or SVG ready for print.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <Link href="/generator">Generate Free QR Card</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </article>
    </MarketingShell>
  );
}
