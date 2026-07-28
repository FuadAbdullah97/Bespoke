import { Mail } from "lucide-react";

import type { AuthUser } from "@/types/auth";
import { formatDisplayDate } from "@/utils/format";

export interface AccountSectionProps {
  user: AuthUser;
}

export function AccountSection({ user }: AccountSectionProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-medium text-foreground">Account</h2>
        <p className="text-sm text-foreground-secondary">Your Bespoke sign-in details.</p>
      </div>

      <div className="flex items-center gap-3 rounded-md border border-border p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
          <Mail className="size-4 text-foreground-secondary" aria-hidden="true" />
        </span>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-foreground">{user.email ?? "No email on file"}</span>
          <span className="text-xs text-foreground-muted">
            Member since {formatDisplayDate(user.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
