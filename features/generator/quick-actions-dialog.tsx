"use client";

import Link from "next/link";
import { CheckCircle2, Download, FolderHeart, Images, RotateCw } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface QuickActionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDownloadAgain: () => void;
  onCreateAnother: () => void;
  onSaveDesign: () => void;
}

/** Post-download confirmation with quick next steps, per the PRD's "Download Experience". */
export function QuickActionsDialog({
  open,
  onOpenChange,
  onDownloadAgain,
  onCreateAnother,
  onSaveDesign,
}: QuickActionsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="flex size-11 items-center justify-center rounded-full bg-success/10">
            <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
          </div>
          <DialogTitle>Your design is ready</DialogTitle>
          <DialogDescription>Your file has been downloaded. Here&apos;s what&apos;s next.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="justify-start" onClick={onDownloadAgain}>
            <Download className="size-4" aria-hidden="true" />
            Download Again
          </Button>
          <Button variant="secondary" className="justify-start" onClick={onCreateAnother}>
            <RotateCw className="size-4" aria-hidden="true" />
            Create Another
          </Button>
          <Button variant="secondary" className="justify-start" onClick={onSaveDesign}>
            <FolderHeart className="size-4" aria-hidden="true" />
            Save Design
          </Button>
          <Button variant="secondary" className="justify-start" asChild>
            <Link href="/templates">
              <Images className="size-4" aria-hidden="true" />
              View Templates
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
