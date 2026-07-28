import { AppShell } from "@/components/layout/app-shell";

export default function DashboardLoading() {
  return (
    <AppShell>
      <div className="flex flex-col gap-8 animate-pulse py-6">
        <div className="flex flex-col gap-3">
          <div className="h-8 w-48 rounded-md bg-muted" />
          <div className="h-4 w-80 rounded-md bg-muted/60" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 rounded-xl border border-border bg-card p-6 shadow-soft-xs" />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
