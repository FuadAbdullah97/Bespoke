import { cn } from "@/lib/utils";

export interface PreviewGuidesOverlayProps {
  showSafeArea: boolean;
  showMargins: boolean;
}

/**
 * Purely visual print guides layered over the card preview. Rendered as a
 * sibling of the captured node (never inside it), so exports never pick up
 * these guide lines.
 */
export function PreviewGuidesOverlay({ showSafeArea, showMargins }: PreviewGuidesOverlayProps) {
  if (!showSafeArea && !showMargins) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {showMargins ? (
        <div
          className="absolute inset-[3%] border border-dashed border-[#5B7FBD]/70"
          aria-hidden="true"
        />
      ) : null}
      {showSafeArea ? (
        <div
          className={cn("absolute inset-[7%] border border-dashed border-[#C85A50]/80")}
          aria-hidden="true"
        />
      ) : null}
      {showSafeArea ? (
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-[#C85A50] px-2 py-0.5 text-[10px] font-medium text-white">
          Safe area
        </span>
      ) : null}
    </div>
  );
}
