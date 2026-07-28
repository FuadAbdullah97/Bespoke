"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { HEADLINE_LIBRARY, SUPPORTING_TEXT_LIBRARY } from "@/constants/copy";
import { useGeneratorStore } from "@/features/generator/generator-store";

function SuggestionRow({
  options,
  onPick,
}: {
  options: readonly string[];
  onPick: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onPick(option)}
          className={cn(
            "rounded-full border border-border px-2.5 py-1 text-[11px] text-foreground-secondary",
            "transition-colors duration-150 ease-out hover:border-foreground/40 hover:text-foreground",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

/**
 * Optional card message customization (headline + supporting text). Left
 * blank, the live preview falls back to the selected template's own default
 * copy — this only overrides it once the user actually types something.
 */
export function CardMessageFields() {
  const headline = useGeneratorStore((state) => state.headline);
  const supporting = useGeneratorStore((state) => state.supporting);
  const setHeadline = useGeneratorStore((state) => state.setHeadline);
  const setSupporting = useGeneratorStore((state) => state.setSupporting);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="generator-headline">Headline</Label>
        <Input
          id="generator-headline"
          type="text"
          placeholder="Uses the template's default headline"
          value={headline}
          onChange={(event) => setHeadline(event.target.value)}
          maxLength={80}
        />
        <SuggestionRow options={HEADLINE_LIBRARY} onPick={setHeadline} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="generator-supporting">Supporting Text</Label>
        <Textarea
          id="generator-supporting"
          placeholder="Uses the template's default supporting text"
          value={supporting}
          onChange={(event) => setSupporting(event.target.value)}
          maxLength={200}
          rows={2}
        />
        <SuggestionRow options={SUPPORTING_TEXT_LIBRARY} onPick={setSupporting} />
      </div>
    </div>
  );
}
