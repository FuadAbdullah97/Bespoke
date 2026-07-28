import type { Metadata } from "next";
import Link from "next/link";

import { MarketingShell } from "@/components/layout/marketing-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Bespoke collects, uses, and protects your information and your clients' data.",
};

const LAST_UPDATED = "July 24, 2026";

export default function PrivacyPolicyPage() {
  return (
    <MarketingShell>
      <article className="container-landing py-20">
        <div className="mx-auto flex max-w-[70ch] flex-col gap-12">
          <header className="flex flex-col gap-3 border-b border-border pb-10">
            <span className="text-sm font-medium tracking-wide text-foreground-secondary uppercase">
              Legal
            </span>
            <h1 className="font-serif text-4xl leading-tight text-foreground md:text-5xl">
              Privacy Policy
            </h1>
            <p className="text-sm text-foreground-muted">Last updated: {LAST_UPDATED}</p>
          </header>

          <section className="flex flex-col gap-4">
            <p className="leading-relaxed text-foreground-secondary">
              Bespoke (&quot;Bespoke,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) builds
              premium, print-ready review materials for beauty professionals. This Privacy Policy
              explains what information we collect when you use our website and application (the
              &quot;Service&quot;), how we use it, and the choices you have. By using the Service,
              you agree to the practices described below.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">1. Information We Collect</h2>
            <h3 className="text-base font-medium text-foreground">Account Information</h3>
            <p className="leading-relaxed text-foreground-secondary">
              When you create an account, we collect your email address and a securely hashed
              password (authentication is handled by Supabase; we never store plaintext
              passwords).
            </p>
            <h3 className="text-base font-medium text-foreground">Business &amp; Brand Information</h3>
            <p className="leading-relaxed text-foreground-secondary">
              To personalize your review materials, we store the information you provide,
              including your business name, uploaded logo, extracted brand colors, and your
              Google Business review link. You control this information at all times from Brand
              Studio and can update or delete it whenever you like.
            </p>
            <h3 className="text-base font-medium text-foreground">Designs &amp; Usage Data</h3>
            <p className="leading-relaxed text-foreground-secondary">
              We store the designs you create or save so you can revisit and re-download them
              later. We also collect basic usage data (such as pages visited and features used)
              to understand how the Service is used and to improve it.
            </p>
            <h3 className="text-base font-medium text-foreground">Cookies</h3>
            <p className="leading-relaxed text-foreground-secondary">
              We use strictly necessary cookies to keep you signed in and to remember your
              preferences. We do not use third-party advertising cookies.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">2. How We Use Your Information</h2>
            <p className="leading-relaxed text-foreground-secondary">
              We use the information above to: operate and maintain the Service; generate and
              render your review card designs; save your designs and brand assets between
              sessions; respond to support requests; and improve the reliability and quality of
              the product. We do not use your business or client data to train third-party AI
              models.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">3. Data Sharing &amp; Third Parties</h2>
            <p className="leading-relaxed text-foreground-secondary">
              We do not sell your personal information. We share data only with the service
              providers necessary to operate Bespoke, each bound by their own confidentiality and
              security obligations:
            </p>
            <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-foreground-secondary">
              <li>Supabase — authentication, database, and file storage.</li>
              <li>Our hosting provider — application infrastructure and logs.</li>
            </ul>
            <p className="leading-relaxed text-foreground-secondary">
              The Google Business review link you provide is embedded directly into your QR code
              as a public URL you control. Bespoke is not affiliated with, endorsed by, or
              sponsored by Google LLC.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">4. Data Retention</h2>
            <p className="leading-relaxed text-foreground-secondary">
              We retain your account and business information for as long as your account remains
              active. If you delete your account, we permanently delete your saved designs, brand
              assets, and personal information within 30 days, except where retention is required
              to comply with a legal obligation.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">5. Data Security</h2>
            <p className="leading-relaxed text-foreground-secondary">
              We use industry-standard safeguards — including encryption in transit, access
              controls, and row-level security on our database — to protect your information.
              No method of transmission or storage is completely secure, so we cannot guarantee
              absolute security.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">6. Your Rights</h2>
            <p className="leading-relaxed text-foreground-secondary">
              Depending on where you live, you may have the right to access, correct, export, or
              delete your personal information. You can manage most of this yourself from
              Settings, or contact us and we will respond within a reasonable timeframe.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">7. Children&apos;s Privacy</h2>
            <p className="leading-relaxed text-foreground-secondary">
              Bespoke is intended for business use and is not directed at individuals under 18. We
              do not knowingly collect personal information from children.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">8. Changes to This Policy</h2>
            <p className="leading-relaxed text-foreground-secondary">
              We may update this Privacy Policy from time to time. If we make material changes, we
              will notify you by updating the &quot;Last updated&quot; date above and, where
              appropriate, through the Service directly.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-foreground">9. Contact Us</h2>
            <p className="leading-relaxed text-foreground-secondary">
              Questions about this Privacy Policy can be sent to{" "}
              <a
                href="mailto:hellofuadabdullah@gmail.com"
                className="text-foreground underline underline-offset-4"
              >
                hellofuadabdullah@gmail.com
              </a>{" "}
              or through our{" "}
              <Link href="/contact" className="text-foreground underline underline-offset-4">
                contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
    </MarketingShell>
  );
}
