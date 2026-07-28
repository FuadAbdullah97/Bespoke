import Link from "next/link";

import {
  FAQ_ITEMS,
  FINAL_CTA_COPY,
  HOW_IT_WORKS_STEPS,
} from "@/constants/copy";
import { getTemplateById, TEMPLATES, type Template } from "@/constants/templates";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { HomeHero } from "@/components/marketing/home-hero";
import { FeaturedTemplates } from "@/components/marketing/featured-templates";
import { Reveal } from "@/components/marketing/reveal";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FEATURED_TEMPLATE_IDS = [
  "reception-noir-editorial",
  "counter-folded-tent",
  "treatment-spa-luxury",
  "business-card-gilded",
] as const;

const SPACES = [
  {
    label: "Reception Desks",
    copy: "First-impression QR stationery that matches your salon or clinic's luxury aesthetic.",
  },
  {
    label: "Treatment Rooms",
    copy: "Quiet, elegant review requests for post-treatment care — inviting, never pushy.",
  },
  {
    label: "Checkout Counters",
    copy: "Acrylic stand cards and handbag takeaway notes for seamless scanning at payment.",
  },
] as const;

const HOW_DESCRIPTIONS = [
  "Paste your Google Business review URL into the generator.",
  "Select an editorial layout built for your salon or MedSpa.",
  "Upload your logo and match your studio's brand colors.",
  "Export print-ready 300 DPI PDF, PNG, or vector SVG files.",
] as const;

function getFeaturedTemplates(): Template[] {
  return FEATURED_TEMPLATE_IDS.map((id) => getTemplateById(id)).filter(
    (template): template is Template => template !== undefined,
  );
}

export default function HomePage() {
  const heroTemplate = getTemplateById("reception-noir-editorial") ?? TEMPLATES[0];
  const featuredTemplates = getFeaturedTemplates();

  return (
    <MarketingShell immersive>
      <HomeHero template={heroTemplate} />

      <section
        id="features"
        className="relative overflow-hidden bg-[#F2F3F1] py-20 md:py-28"
        aria-labelledby="positioning-heading"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 55% at 100% 0%, rgba(111,127,104,0.08) 0%, transparent 55%)",
          }}
        />
        <div className="container-landing relative">
          <Reveal className="mx-auto flex max-w-3xl flex-col gap-5 text-center">
            <p className="text-xs font-medium tracking-[0.22em] text-[#5C5F66] uppercase">
              Built for Beauty & Wellness Professionals
            </p>
            <h2
              id="positioning-heading"
              className="font-serif text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.12] tracking-[-0.02em] text-[#171412]"
            >
              Google Review stationery as refined as your treatments.
            </h2>
            <p className="mx-auto max-w-[48ch] text-base leading-relaxed text-[#171412]/62">
              Bespoke helps MedSpas, salons, PMU artists, and aesthetic practices replace generic paper signs with luxury, custom QR code displays that clients love to scan.
            </p>
          </Reveal>

          <div className="mt-16 grid grid-cols-1 gap-0 border-t border-[#171412]/12 md:mt-20 md:grid-cols-3">
            {SPACES.map((space, index) => (
              <Reveal
                key={space.label}
                delay={0.08 * index}
                className="border-b border-[#171412]/12 px-0 py-8 md:border-r md:border-b-0 md:px-8 md:py-10 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
              >
                <p className="font-serif text-2xl text-[#171412] md:text-3xl">{space.label}</p>
                <p className="mt-3 max-w-[28ch] text-sm leading-relaxed text-[#171412]/58">
                  {space.copy}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        id="templates"
        className="border-t border-[#171412]/08 bg-[#FAFAF8] py-20 md:py-28"
        aria-labelledby="templates-heading"
      >
        <div className="container-landing flex flex-col gap-12">
          <Reveal className="flex max-w-2xl flex-col gap-4">
            <p className="text-xs font-medium tracking-[0.22em] text-[#5C5F66] uppercase">
              Designer Collection
            </p>
            <h2
              id="templates-heading"
              className="font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.12] tracking-[-0.02em] text-[#171412]"
            >
              QR Displays Designed for Every Room in Your Studio.
            </h2>
            <p className="max-w-[46ch] text-base leading-relaxed text-[#171412]/58">
              Editorial layouts for reception desks, treatment suites, acrylic counter stands, and takeaway cards — ready to brand and print in seconds.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <FeaturedTemplates templates={featuredTemplates} />
          </Reveal>
        </div>
      </section>

      <section
        id="how-it-works"
        className="relative overflow-hidden bg-[#171412] py-20 text-[#F4EFE6] md:py-28"
        aria-labelledby="how-heading"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 50% 60% at 0% 50%, rgba(196,165,116,0.1) 0%, transparent 55%)",
          }}
        />
        <div className="container-landing relative flex flex-col gap-14">
          <Reveal className="flex max-w-xl flex-col gap-4">
            <p className="text-xs font-medium tracking-[0.22em] text-[#C4A574] uppercase">
              Simple Workflow
            </p>
            <h2
              id="how-heading"
              className="font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.12] tracking-[-0.02em]"
            >
              Create Your Card in 4 Simple Steps.
            </h2>
          </Reveal>

          <ol className="grid grid-cols-1 gap-0 border-t border-[#F4EFE6]/14 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <li
                key={step.step}
                className="border-b border-[#F4EFE6]/14 py-8 sm:px-6 sm:py-10 lg:border-r lg:border-b-0 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
              >
                <Reveal delay={0.06 * index} className="flex flex-col gap-4">
                  <span className="font-serif text-4xl leading-none text-[#C4A574]/80 md:text-5xl">
                    {String(step.step).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-2">
                    <p className="text-base font-medium text-[#F4EFE6]">{step.title}</p>
                    <p className="max-w-[24ch] text-sm leading-relaxed text-[#F4EFE6]/48">
                      {HOW_DESCRIPTIONS[index]}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="faq"
        className="bg-[#F2F3F1] py-20 md:py-28"
        aria-labelledby="faq-heading"
      >
        <div className="container-landing grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="text-xs font-medium tracking-[0.22em] text-[#5C5F66] uppercase">
              Questions
            </p>
            <h2
              id="faq-heading"
              className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] leading-[1.12] tracking-[-0.02em] text-[#171412]"
            >
              Straight answers.
            </h2>
            <p className="mt-4 max-w-[30ch] text-sm leading-relaxed text-[#171412]/55">
              Everything you need before you generate your first card.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-8">
            <Accordion type="single" collapsible className="w-full border-t border-[#171412]/12">
              {FAQ_ITEMS.map((item, index) => (
                <AccordionItem key={item.question} value={`faq-${index}`}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      <section
        className="relative overflow-hidden bg-[#12100E] py-24 text-[#F4EFE6] md:py-32"
        aria-labelledby="cta-heading"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 60% 70% at 70% 40%, rgba(196,165,116,0.14) 0%, transparent 55%),
              linear-gradient(165deg, #1A1612 0%, #12100E 100%)
            `,
          }}
        />
        <div className="container-landing relative">
          <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
            <h2
              id="cta-heading"
              className="font-serif text-[clamp(2.1rem,4.5vw,3.4rem)] leading-[1.1] tracking-[-0.02em]"
            >
              {FINAL_CTA_COPY.headline}
            </h2>
            <p className="max-w-[38ch] text-base leading-relaxed text-[#F4EFE6]/55">
              {FINAL_CTA_COPY.description}
            </p>
            <Button
              size="lg"
              className="mt-2 bg-[#F4EFE6] text-[#12100E] hover:bg-white active:bg-[#E8E0D4]"
              asChild
            >
              <Link href="/generator">{FINAL_CTA_COPY.primaryCta}</Link>
            </Button>
          </Reveal>
        </div>
      </section>
    </MarketingShell>
  );
}
