import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { DashboardView } from "@/features/dashboard/dashboard-view";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ensureBrandProfile } from "@/services/brand-service";
import { listSavedDesigns } from "@/services/design-service";

export const metadata: Metadata = {
  title: "Dashboard — Bespoke",
  description: "Your recent designs, brand status, and quick actions.",
};

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const supabase = await createClient();

  const [brandResult, designsResult] = supabase
    ? await Promise.all([ensureBrandProfile(supabase, user.id), listSavedDesigns(supabase, user.id)])
    : [null, null];

  return (
    <AppShell>
      <DashboardView
        user={user}
        brandProfile={brandResult?.data ?? null}
        designs={designsResult?.data ?? []}
      />
    </AppShell>
  );
}
