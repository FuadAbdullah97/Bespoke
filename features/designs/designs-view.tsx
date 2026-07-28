"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FolderKanban, Search } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/sonner";
import { createClient } from "@/lib/supabase/client";
import { deleteSavedDesign, duplicateSavedDesign, updateSavedDesign } from "@/services/design-service";
import { TEMPLATE_CATEGORIES, getTemplateById } from "@/constants/templates";
import type { SavedDesign } from "@/types/design";
import type { DownloadType } from "@/types/database";
import { DesignCard } from "@/features/designs/design-card";
import { EditDesignDialog, type EditDesignFormValues } from "@/features/designs/edit-design-dialog";
import { useDesignExport } from "@/features/designs/use-design-export";

export interface DesignsViewProps {
  userId: string;
  businessName: string;
  initialDesigns: SavedDesign[];
}

const ALL_CATEGORIES = "all";

export function DesignsView({ userId, businessName, initialDesigns }: DesignsViewProps) {
  const [designs, setDesigns] = useState(initialDesigns);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>(ALL_CATEGORIES);
  const [busyDesignId, setBusyDesignId] = useState<string | null>(null);
  const [editingDesign, setEditingDesign] = useState<SavedDesign | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const { exportStage, download } = useDesignExport(userId);

  const usedCategories = useMemo(() => {
    const categories = new Set(
      designs.map((design) => getTemplateById(design.templateId)?.category).filter(Boolean),
    );
    return TEMPLATE_CATEGORIES.filter((c) => categories.has(c.value));
  }, [designs]);

  const filteredDesigns = useMemo(() => {
    const query = search.trim().toLowerCase();
    return designs.filter((design) => {
      const template = getTemplateById(design.templateId);
      if (category !== ALL_CATEGORIES && template?.category !== category) return false;
      if (!query) return true;
      return (
        design.name.toLowerCase().includes(query) || (template?.name.toLowerCase().includes(query) ?? false)
      );
    });
  }, [designs, search, category]);

  async function handleDuplicate(design: SavedDesign) {
    setBusyDesignId(design.id);
    try {
      const supabase = createClient();
      const result = await duplicateSavedDesign(supabase, design.id);
      if (result.error) {
        toast.error(result.error.message || "Couldn't duplicate this design.");
        return;
      }
      setDesigns((prev) => [result.data, ...prev]);
      toast.success("Design duplicated.");
    } finally {
      setBusyDesignId(null);
    }
  }

  async function handleDeleteConfirmed() {
    if (!pendingDeleteId) return;
    const designId = pendingDeleteId;
    setPendingDeleteId(null);
    setBusyDesignId(designId);
    try {
      const supabase = createClient();
      const result = await deleteSavedDesign(supabase, designId);
      if (result.error) {
        toast.error(result.error.message || "Couldn't delete this design.");
        return;
      }
      setDesigns((prev) => prev.filter((design) => design.id !== designId));
      toast.success("Design deleted.");
    } finally {
      setBusyDesignId(null);
    }
  }

  function handleDownload(design: SavedDesign, format: DownloadType) {
    download(design, businessName, format);
  }

  async function handleEditSubmit(designId: string, values: EditDesignFormValues) {
    setIsSavingEdit(true);
    try {
      const current = designs.find((design) => design.id === designId);
      if (!current) return;

      const supabase = createClient();
      const result = await updateSavedDesign(supabase, designId, {
        name: values.name,
        templateId: values.templateId,
        reviewLink: values.reviewLink,
        layoutSettings: {
          ...current.layoutSettings,
          colors: {
            ...current.layoutSettings.colors,
            neutral: values.neutral,
            text: values.text,
            accent: values.accent,
          },
          qr: {
            ...current.layoutSettings.qr,
            foregroundColor: values.qrForeground,
            backgroundColor: values.neutral,
          },
          content: {
            ...current.layoutSettings.content,
            headline: values.headline,
            supportingText: values.supportingText,
            callToAction: values.callToAction,
          },
        },
      });

      if (result.error) {
        toast.error(result.error.message || "Couldn't save your changes.");
        return;
      }

      setDesigns((prev) => prev.map((design) => (design.id === designId ? result.data : design)));
      setEditingDesign(null);
      toast.success("Design updated.");
    } finally {
      setIsSavingEdit(false);
    }
  }

  if (designs.length === 0) {
    return (
      <div className="flex flex-col gap-10">
        <PageHeader title="My Designs" description="Every design you save from the generator lives here." />
        <EmptyState
          icon={FolderKanban}
          title="No saved designs yet"
          description="Generate a review card in the free generator and save it to start building your library — you can revisit, duplicate, and re-download every saved design anytime."
          action={
            <Button asChild>
              <Link href="/generator">Create Your First Design</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="My Designs" description="Every design you save from the generator lives here." />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search designs..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-10"
            aria-label="Search designs"
          />
        </div>

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="sm:w-56">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
            {usedCategories.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredDesigns.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No designs match your search"
          description="Try a different search term or clear your filters."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredDesigns.map((design) => (
            <DesignCard
              key={design.id}
              design={design}
              businessName={businessName}
              isBusy={busyDesignId === design.id}
              onEdit={() => setEditingDesign(design)}
              onDuplicate={() => void handleDuplicate(design)}
              onDownload={(format) => handleDownload(design, format)}
              onDelete={() => setPendingDeleteId(design.id)}
            />
          ))}
        </div>
      )}

      <EditDesignDialog
        design={editingDesign}
        businessName={businessName}
        isSaving={isSavingEdit}
        onOpenChange={(open) => !open && setEditingDesign(null)}
        onSubmit={handleEditSubmit}
      />

      <AlertDialog open={Boolean(pendingDeleteId)} onOpenChange={(open) => !open && setPendingDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this design?</AlertDialogTitle>
            <AlertDialogDescription>
              This can&apos;t be undone. The design will be permanently removed from My Designs.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleDeleteConfirmed()}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {exportStage}
    </div>
  );
}
