"use client";

import { useState } from "react";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/sonner";
import { createClient } from "@/lib/supabase/client";
import { updateEmailPreferences } from "@/services/brand-service";
import type { EmailPreferences } from "@/types/brand";

export interface EmailPreferencesSectionProps {
  userId: string;
  initialPreferences: EmailPreferences;
}

const TOGGLES: ReadonlyArray<{ key: keyof EmailPreferences; label: string; description: string }> = [
  {
    key: "productUpdates",
    label: "Product Updates",
    description: "New templates, features, and improvements to Bespoke.",
  },
  {
    key: "reviewTips",
    label: "Review Tips",
    description: "Occasional guidance on getting more Google reviews.",
  },
  {
    key: "marketing",
    label: "Marketing",
    description: "Offers and promotions from Bespoke.",
  },
];

export function EmailPreferencesSection({ userId, initialPreferences }: EmailPreferencesSectionProps) {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [savingKey, setSavingKey] = useState<keyof EmailPreferences | null>(null);

  async function handleToggle(key: keyof EmailPreferences, checked: boolean) {
    const next = { ...preferences, [key]: checked };
    setPreferences(next);
    setSavingKey(key);
    try {
      const supabase = createClient();
      const result = await updateEmailPreferences(supabase, userId, next);
      if (result.error) {
        setPreferences(preferences);
        toast.error("Couldn't save that preference. Please try again.");
        return;
      }
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-medium text-foreground">Email Preferences</h2>
        <p className="text-sm text-foreground-secondary">Choose what Bespoke can email you about.</p>
      </div>

      <div className="flex flex-col divide-y divide-border rounded-md border border-border">
        {TOGGLES.map((toggle) => (
          <div key={toggle.key} className="flex items-center justify-between gap-4 p-4">
            <div className="flex flex-col gap-0.5">
              <Label htmlFor={`email-pref-${toggle.key}`}>{toggle.label}</Label>
              <span className="text-xs text-foreground-secondary">{toggle.description}</span>
            </div>
            <Switch
              id={`email-pref-${toggle.key}`}
              checked={preferences[toggle.key]}
              disabled={savingKey === toggle.key}
              onCheckedChange={(checked) => void handleToggle(toggle.key, checked)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
