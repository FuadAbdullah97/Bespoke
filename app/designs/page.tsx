import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { DesignsView } from "@/features/designs/designs-view";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ensureBrandProfile } from "@/services/brand-service";
import { listSavedDesigns } from "@/services/design-service";

export const metadata: Metadata = {
  title: "My Designs — Bespoke",
  description: "Every review card design you've saved, ready to edit, duplicate, or download.",
};

export default async function DesignsPage() {
  const user = await requireUser("/designs");
  const supabase = await createClient();

  const [brandResult, designsResult] = supabase
    ? await Promise.all([ensureBrandProfile(supabase, user.id), listSavedDesigns(supabase, user.id)])
    : [null, null];

  return (
    <AppShell>
      <DesignsView
        userId={user.id}
        businessName={brandResult?.data?.businessName ?? ""}
        initialDesigns={designsResult?.data ?? []}
      />
    </AppShell>
  );
}
