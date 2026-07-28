"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import type { Template } from "@/constants/templates";
import { HERO_COPY } from "@/constants/copy";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { Button } from "@/components/ui/button";

export interface HomeHeroProps {
  template: Template;
}

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Full-bleed hero — brand first, one headline, one line, CTAs,
 * and a dominant print preview as the visual plane.
 */
export function HomeHero({ template }: HomeHeroProps) {
  return (
    <section
      className="relative isolate min-h-[min(92svh,920px)] overflow-hidden bg-[#12100E] text-[#F4EFE6]"
      aria-labelledby="hero-brand"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 55% 70% at 78% 42%, rgba(196,165,116,0.16) 0%, transparent 58%),
            radial-gradient(ellipse 45% 40% at 8% 90%, rgba(255,255,255,0.04) 0%, transparent 50%),
            linear-gradient(160deg, #1A1612 0%, #12100E 42%, #0C0B0A 100%)
          `,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="container-landing relative grid min-h-[min(92svh,920px)] grid-cols-1 items-center gap-12 pt-28 pb-16 lg:grid-cols-12 lg:gap-8 lg:pt-32 lg:pb-20">
        <div className="flex flex-col gap-8 lg:col-span-5 lg:gap-10">
          <div className="flex flex-col gap-5">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
            >
              <span className="inline-flex items-center rounded-full border border-[#C4A574]/40 bg-[#C4A574]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#C4A574] uppercase">
                {HERO_COPY.eyebrow}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease }}
              className="max-w-2xl font-serif text-[clamp(2.2rem,4vw,3.5rem)] font-normal leading-[1.1] tracking-[-0.02em] text-[#F4EFE6]"
            >
              {HERO_COPY.headline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease }}
              className="max-w-xl text-base leading-relaxed text-[#F4EFE6]/70 sm:text-lg"
            >
              {HERO_COPY.description}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.32, ease }}
            className="flex flex-wrap items-center gap-3"
          >
            <Button
              size="lg"
              className="bg-[#F4EFE6] text-[#12100E] hover:bg-white active:bg-[#E8E0D4]"
              asChild
            >
              <Link href="/generator">{HERO_COPY.primaryCta}</Link>
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="border-[#F4EFE6]/28 bg-transparent text-[#F4EFE6] hover:bg-[#F4EFE6]/08 hover:text-[#F4EFE6]"
              asChild
            >
              <Link href="/templates">{HERO_COPY.secondaryCta}</Link>
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.18, ease }}
          className="relative flex justify-center lg:col-span-7 lg:justify-end"
        >
          <div className="relative w-full max-w-[420px] sm:max-w-[460px] lg:mr-[-4%] lg:max-w-[520px]">
            <div
              aria-hidden="true"
              className="absolute -inset-10 rounded-full opacity-60 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle at 50% 45%, rgba(196,165,116,0.22) 0%, transparent 65%)",
              }}
            />
            <div className="relative aspect-[3/4] w-full">
              <div className="absolute inset-0 flex items-center justify-center p-[8%]">
                <div className="w-full max-w-[78%]">
                  <TemplateRenderer
                    template={template}
                    businessName="Atelier Belle"
                    className="shadow-[0_28px_80px_rgba(0,0,0,0.55)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
