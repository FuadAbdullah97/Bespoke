"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Download, LayoutTemplate, Loader2, Palette, QrCode } from "lucide-react";

import { cn } from "@/lib/utils";

interface QuickActionCardProps {
  icon: LucideIcon;
  label: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

function QuickActionCard({ icon: Icon, label, href, onClick, disabled, isLoading }: QuickActionCardProps) {
  const content = (
    <>
      <span className="flex size-11 items-center justify-center rounded-md bg-secondary text-foreground transition-colors group-hover:bg-accent">
        {isLoading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Icon className="size-4" aria-hidden="true" />
        )}
      </span>
      <span className="text-sm font-semibold text-foreground">{label}</span>
    </>
  );

  const className = cn(
    "group flex min-h-[140px] flex-col items-start justify-between gap-5 rounded-lg border border-border bg-card p-5 text-left shadow-soft-sm",
    "transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-soft-md",
    disabled && "pointer-events-none opacity-40",
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={className}>
      {content}
    </button>
  );
}

export interface QuickActionsProps {
  hasDesigns: boolean;
  isDownloading: boolean;
  onDownloadPrevious: () => void;
}

/** PRD "Dashboard Quick Actions": exactly these four, nothing more. */
export function QuickActions({ hasDesigns, isDownloading, onDownloadPrevious }: QuickActionsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <QuickActionCard icon={QrCode} label="Generate New QR" href="/generator" />
      <QuickActionCard icon={Palette} label="Open Brand Studio" href="/brand-studio" />
      <QuickActionCard icon={LayoutTemplate} label="View Templates" href="/templates" />
      <QuickActionCard
        icon={Download}
        label="Download Previous"
        onClick={onDownloadPrevious}
        disabled={!hasDesigns}
        isLoading={isDownloading}
      />
    </div>
  );
}
