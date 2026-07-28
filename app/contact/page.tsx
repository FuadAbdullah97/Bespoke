import type { Metadata } from "next";

import { MarketingShell } from "@/components/layout/marketing-shell";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Bespoke team.",
};

const SUPPORT_EMAIL = "hellofuadabdullah@gmail.com";

export default function ContactPage() {
  return (
    <MarketingShell>
      <article className="container-landing py-20">
        <div className="mx-auto flex max-w-[70ch] flex-col gap-10">
          <header className="flex flex-col gap-3 border-b border-border pb-10">
            <span className="text-sm font-medium tracking-wide text-foreground-secondary uppercase">
              Contact
            </span>
            <h1 className="font-serif text-4xl leading-tight text-foreground md:text-5xl">
              Contact Us
            </h1>
          </header>

          <div className="flex flex-col gap-6 text-base leading-relaxed text-foreground-secondary">
            <p>
              Questions about templates, branding, or your account? Reach out anytime — we are
              happy to help.
            </p>
            <p>
              Email us at{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
              >
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
          </div>
        </div>
      </article>
    </MarketingShell>
  );
}
