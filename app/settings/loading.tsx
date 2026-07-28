import { AppShell } from "@/components/layout/app-shell";

export default function SettingsLoading() {
  return (
    <AppShell>
      <div className="flex flex-col gap-8 animate-pulse py-6">
        <div className="flex flex-col gap-3">
          <div className="h-8 w-36 rounded-md bg-muted" />
          <div className="h-4 w-64 rounded-md bg-muted/60" />
        </div>
        <div className="h-64 max-w-xl rounded-xl border border-border bg-card p-6 shadow-soft-xs" />
      </div>
    </AppShell>
  );
}
