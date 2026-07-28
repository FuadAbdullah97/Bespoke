import Link from "next/link";

import { PageHeader } from "@/components/common/page-header";
import { Separator } from "@/components/ui/separator";
import { AccountSection } from "@/features/settings/account-section";
import { PasswordSection } from "@/features/settings/password-section";
import { EmailPreferencesSection } from "@/features/settings/email-preferences-section";
import { DeleteAccountSection } from "@/features/settings/delete-account-section";
import type { AuthUser } from "@/types/auth";
import type { EmailPreferences } from "@/types/brand";
import packageJson from "@/package.json";

export interface SettingsViewProps {
  user: AuthUser;
  emailPreferences: EmailPreferences;
}

export function SettingsView({ user, emailPreferences }: SettingsViewProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <PageHeader title="Settings" description="Manage your account, password, and preferences." />

      <AccountSection user={user} />
      <Separator />

      <PasswordSection />
      <Separator />

      <EmailPreferencesSection userId={user.id} initialPreferences={emailPreferences} />
      <Separator />

      <DeleteAccountSection />
      <Separator />

      <div className="flex flex-col gap-1 text-sm text-foreground-secondary">
        <Link href="/privacy" className="w-fit underline-offset-4 hover:underline">
          Privacy Policy
        </Link>
        <span className="text-xs text-foreground-muted">Bespoke v{packageJson.version}</span>
      </div>
    </div>
  );
}
