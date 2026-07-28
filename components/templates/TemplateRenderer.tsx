"use client";

import { forwardRef, useMemo } from "react";
import { QRCodeSVG } from "qrcode.react";

import { cn } from "@/lib/utils";
import {
  DEFAULT_CTA_TEXT,
  DEFAULT_PREVIEW_BUSINESS_NAME,
  DEFAULT_PREVIEW_REVIEW_URL,
  type Template,
  type TemplateBorderStyle,
  type TemplateStyle,
} from "@/constants/templates";

export interface TemplateColorOverride {
  background?: string;
  textColor?: string;
  accentColor?: string;
}

export interface TemplateQrOptions {
  fgColor?: string;
  bgColor?: string;
  marginSize?: number;
  frame?: boolean;
}

export interface TemplateRendererProps {
  template: Template;
  reviewUrl?: string;
  businessName?: string;
  logoUrl?: string;
  headline?: string;
  supporting?: string;
  ctaText?: string;
  colors?: TemplateColorOverride;
  qrOptions?: TemplateQrOptions;
  className?: string;
}

const PADDING_CLASS: Record<Template["layout"]["padding"], string> = {
  compact: "p-[7%]",
  comfortable: "p-[10%]",
  spacious: "p-[12%]",
};

const STYLE_TEXT_TREATMENT: Record<
  TemplateStyle,
  { headline: string; business: string; supporting: string }
> = {
  minimal: { headline: "tracking-[-0.02em]", business: "tracking-[0.28em]", supporting: "" },
  luxury: { headline: "italic tracking-[-0.01em]", business: "tracking-[0.32em]", supporting: "" },
  editorial: {
    headline: "uppercase tracking-[-0.03em]",
    business: "tracking-[0.36em]",
    supporting: "",
  },
  modern: { headline: "tracking-[-0.025em]", business: "tracking-[0.22em]", supporting: "" },
  medical: { headline: "tracking-[-0.02em]", business: "tracking-[0.2em]", supporting: "" },
  soft: { headline: "italic tracking-[-0.01em]", business: "tracking-[0.24em]", supporting: "" },
  elegant: { headline: "italic tracking-[-0.015em]", business: "tracking-[0.3em]", supporting: "" },
};

function withAlpha(hex: string, alphaHex: string): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  return `${hex}${alphaHex}`;
}

function isDarkHex(hex: string): boolean {
  const cleaned = hex.replace("#", "");
  if (cleaned.length !== 6) return false;
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}

function Ornament({ accentColor }: { accentColor: string }) {
  return (
    <div className="flex w-full items-center justify-center gap-[2.2cqw]" aria-hidden="true">
      <span className="h-px flex-1 max-w-[18%]" style={{ backgroundColor: withAlpha(accentColor, "55") }} />
      <span
        className="size-[1.4cqw] rotate-45"
        style={{ border: `1px solid ${withAlpha(accentColor, "90")}` }}
      />
      <span className="h-px flex-1 max-w-[18%]" style={{ backgroundColor: withAlpha(accentColor, "55") }} />
    </div>
  );
}

function TemplateBorderOverlay({
  borderStyle,
  accentColor,
  dark,
}: {
  borderStyle: TemplateBorderStyle;
  accentColor: string;
  dark: boolean;
}) {
  if (borderStyle === "none") return null;

  if (borderStyle === "thin") {
    return (
      <div
        className="pointer-events-none absolute inset-[4.5%]"
        style={{ border: `1px solid ${withAlpha(accentColor, dark ? "70" : "50")}` }}
      />
    );
  }

  if (borderStyle === "double") {
    return (
      <>
        <div
          className="pointer-events-none absolute inset-[4%]"
          style={{ border: `1px solid ${withAlpha(accentColor, dark ? "75" : "55")}` }}
        />
        <div
          className="pointer-events-none absolute inset-[5.8%]"
          style={{ border: `1px solid ${withAlpha(accentColor, dark ? "40" : "30")}` }}
        />
      </>
    );
  }

  // Elegant — outer hairline + corner brackets
  return (
    <>
      <div
        className="pointer-events-none absolute inset-[4.5%]"
        style={{ border: `1px solid ${withAlpha(accentColor, dark ? "45" : "35")}` }}
      />
      {(
        [
          "top-[3.2%] left-[3.2%] border-l border-t",
          "top-[3.2%] right-[3.2%] border-r border-t",
          "bottom-[3.2%] left-[3.2%] border-l border-b",
          "bottom-[3.2%] right-[3.2%] border-r border-b",
        ] as const
      ).map((cls) => (
        <span
          key={cls}
          className={cn("pointer-events-none absolute h-[8%] w-[8%]", cls)}
          style={{ borderColor: accentColor, borderWidth: 1.5 }}
        />
      ))}
    </>
  );
}

function Atmosphere({ dark, accentColor }: { dark: boolean; accentColor: string }) {
  if (dark) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 55% at 50% 0%, ${withAlpha(accentColor, "18")} 0%, transparent 55%),
            radial-gradient(ellipse 70% 50% at 50% 100%, rgba(255,255,255,0.04) 0%, transparent 50%)
          `,
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background: `
          radial-gradient(ellipse 90% 60% at 50% -10%, rgba(255,255,255,0.65) 0%, transparent 55%),
          radial-gradient(ellipse 70% 40% at 100% 100%, ${withAlpha(accentColor, "10")} 0%, transparent 50%)
        `,
      }}
    />
  );
}

function TemplateLogo({
  logoUrl,
  businessName,
  accentColor,
  textColor,
  align,
}: {
  logoUrl?: string;
  businessName: string;
  accentColor: string;
  textColor: string;
  align: "center" | "left";
}) {
  if (logoUrl) {
    return (
      <div className={cn("flex h-[11cqw] w-full items-center", align === "left" ? "justify-start" : "justify-center")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${businessName} logo`}
          className="max-h-full max-w-[42%] object-contain"
        />
      </div>
    );
  }

  return (
    <div className={cn("flex w-full", align === "left" ? "justify-start" : "justify-center")}>
      <div
        className="flex h-[10cqw] w-[10cqw] items-center justify-center"
        style={{
          border: `1px solid ${withAlpha(accentColor, "70")}`,
          color: textColor,
        }}
      >
        <span className="font-serif text-[4.4cqw] leading-none tracking-wide">
          {businessName.charAt(0).toUpperCase()}
        </span>
      </div>
    </div>
  );
}

function TemplateQrBlock({
  reviewUrl,
  accentColor,
  textColor,
  ctaText,
  showCta,
  qrOptions,
  sizeClass,
  dark,
}: {
  reviewUrl: string;
  accentColor: string;
  textColor: string;
  ctaText: string;
  showCta: boolean;
  qrOptions?: TemplateQrOptions;
  sizeClass: string;
  dark: boolean;
}) {
  const frame = qrOptions?.frame ?? true;
  const fgColor = qrOptions?.fgColor ?? (dark ? "#1A1A1A" : textColor);
  const bgColor = qrOptions?.bgColor ?? "#FFFFFF";
  const marginSize = qrOptions?.marginSize ?? 1;

  return (
    <div className="flex flex-col items-center gap-[2.2cqw]">
      <div
        className={cn(sizeClass, "relative aspect-square")}
        style={{
          backgroundColor: frame ? "#FFFFFF" : "transparent",
          padding: frame ? "7%" : 0,
          boxShadow: frame
            ? dark
              ? "0 1.2cqw 3cqw rgba(0,0,0,0.35)"
              : "0 0.8cqw 2.4cqw rgba(28,25,23,0.1)"
            : "none",
          outline: frame ? `1px solid ${withAlpha(accentColor, dark ? "80" : "40")}` : "none",
          outlineOffset: frame ? "0.35cqw" : 0,
        }}
      >
        <QRCodeSVG
          value={reviewUrl}
          size={512}
          level="H"
          bgColor={bgColor}
          fgColor={fgColor}
          marginSize={marginSize}
          className="h-full w-full"
        />
      </div>
      {showCta ? (
        <p
          className="text-center text-[2.1cqw] font-medium tracking-[0.22em] uppercase"
          style={{ color: accentColor }}
        >
          {ctaText}
        </p>
      ) : null}
    </div>
  );
}

export const TemplateRenderer = forwardRef<HTMLDivElement, TemplateRendererProps>(
  function TemplateRenderer(
    { template, reviewUrl, businessName, logoUrl, headline, supporting, ctaText, colors, qrOptions, className },
    ref,
  ) {
    const { layout } = template;

    const background = colors?.background ?? layout.background;
    const textColor = colors?.textColor ?? layout.textColor;
    const accentColor = colors?.accentColor ?? layout.accentColor;
    const dark = isDarkHex(background);

    const resolvedBusinessName = businessName?.trim() || DEFAULT_PREVIEW_BUSINESS_NAME;
    const resolvedReviewUrl = reviewUrl?.trim() || DEFAULT_PREVIEW_REVIEW_URL;
    const resolvedHeadline = headline ?? template.defaultHeadline;
    const resolvedSupporting = supporting ?? template.defaultSupporting;
    const resolvedCta = ctaText ?? DEFAULT_CTA_TEXT;

    const textTreatment = STYLE_TEXT_TREATMENT[template.style];
    const logoAlign = layout.logoPosition === "top-left" ? "left" : "center";
    const headerAlign =
      layout.logoPosition === "top-left" ? "text-left items-start" : "text-center items-center";
    const compact = layout.padding === "compact";
    const showOrnament = !compact && (layout.showHeadline || layout.showSupporting);

    const aspectRatio = useMemo(
      () => `${template.size.widthIn} / ${template.size.heightIn}`,
      [template.size.widthIn, template.size.heightIn],
    );

    const headerBlock = (
      <div
        className={cn(
          "flex w-full flex-col",
          compact ? "gap-[2cqw]" : "gap-[2.8cqw]",
          headerAlign,
        )}
      >
        {layout.logoPosition !== "none" ? (
          <TemplateLogo
            logoUrl={logoUrl}
            businessName={resolvedBusinessName}
            accentColor={accentColor}
            textColor={textColor}
            align={logoAlign}
          />
        ) : null}

        {layout.showBusinessName ? (
          <p
            className={cn(
              "font-medium uppercase",
              compact ? "text-[3.4cqw]" : "text-[2.35cqw]",
              textTreatment.business,
            )}
            style={{ color: accentColor }}
          >
            {resolvedBusinessName}
          </p>
        ) : null}

        {showOrnament ? <Ornament accentColor={accentColor} /> : null}

        {layout.showHeadline ? (
          <h2
            className={cn(
              "font-serif font-normal leading-[1.08]",
              compact ? "text-[9cqw]" : "text-[7.6cqw]",
              textTreatment.headline,
            )}
            style={{ color: textColor }}
          >
            {resolvedHeadline}
          </h2>
        ) : null}

        {layout.showSupporting ? (
          <p
            className={cn(
              "max-w-[92%] font-normal leading-[1.45]",
              compact ? "text-[3.6cqw]" : "text-[2.7cqw]",
            )}
            style={{ color: textColor, opacity: dark ? 0.72 : 0.62 }}
          >
            {resolvedSupporting}
          </p>
        ) : null}
      </div>
    );

    const qrBlock = (sizeClass: string) => (
      <TemplateQrBlock
        reviewUrl={resolvedReviewUrl}
        accentColor={accentColor}
        textColor={textColor}
        ctaText={resolvedCta}
        showCta={layout.showCta}
        qrOptions={qrOptions}
        sizeClass={sizeClass}
        dark={dark}
      />
    );

    return (
      <div
        ref={ref}
        className={cn("@container relative isolate w-full overflow-hidden font-sans", className)}
        style={{ aspectRatio, backgroundColor: background }}
        data-template-id={template.id}
      >
        <Atmosphere dark={dark} accentColor={accentColor} />
        <TemplateBorderOverlay borderStyle={layout.borderStyle} accentColor={accentColor} dark={dark} />

        <div className={cn("relative z-10 flex h-full w-full flex-col", PADDING_CLASS[layout.padding])}>
          {layout.qrPosition === "right" ? (
            <div className="flex h-full w-full items-center justify-between gap-[5cqw]">
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-[3cqw]">{headerBlock}</div>
              <div className="shrink-0">{qrBlock("w-[28cqw]")}</div>
            </div>
          ) : layout.qrPosition === "center" ? (
            <div className="flex h-full w-full flex-col items-center justify-between gap-[3cqw]">
              <div className="flex min-h-0 flex-1 w-full flex-col items-center justify-center gap-[2cqw] text-center">
                {headerBlock}
              </div>
              <div className="flex shrink-0 flex-col items-center pb-[1cqw]">
                {qrBlock(template.orientation === "square" ? "w-[28cqw]" : "w-[31cqw]")}
              </div>
            </div>
          ) : (
            <div className="flex h-full w-full flex-col">
              <div className="flex flex-1 flex-col justify-center gap-[2.5cqw]">{headerBlock}</div>
              <div className="mt-[3cqw] flex justify-center">{qrBlock("w-[28cqw]")}</div>
            </div>
          )}
        </div>
      </div>
    );
  },
);
