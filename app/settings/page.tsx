import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { SettingsView } from "@/features/settings/settings-view";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ensureBrandProfile } from "@/services/brand-service";
import { DEFAULT_EMAIL_PREFERENCES } from "@/types/brand";

export const metadata: Metadata = {
  title: "Settings — Bespoke",
  description: "Manage your account, password, and preferences.",
};

export default async function SettingsPage() {
  const user = await requireUser("/settings");
  const supabase = await createClient();

  const brandProfile = supabase ? (await ensureBrandProfile(supabase, user.id)).data : null;

  return (
    <AppShell>
      <SettingsView
        user={user}
        emailPreferences={brandProfile?.emailPreferences ?? DEFAULT_EMAIL_PREFERENCES}
      />
    </AppShell>
  );
}
