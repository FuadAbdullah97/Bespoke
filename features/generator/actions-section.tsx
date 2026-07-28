"use client";

import { FolderHeart, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useGeneratorStore } from "@/features/generator/generator-store";

export interface ActionsSectionProps {
  onRequestSaveDesign: () => void;
}

export function ActionsSection({ onRequestSaveDesign }: ActionsSectionProps) {
  const reset = useGeneratorStore((state) => state.reset);

  function handleReset() {
    reset();
    toast.info("Design reset to defaults.");
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button type="button" className="flex-1" onClick={onRequestSaveDesign}>
        <FolderHeart className="size-4" aria-hidden="true" />
        Save Design
      </Button>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button type="button" variant="secondary" className="flex-1">
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset this design?</AlertDialogTitle>
            <AlertDialogDescription>
              This clears your review link, template, and personalization. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>Reset Design</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
