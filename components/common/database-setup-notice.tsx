import Link from "next/link";

import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

export interface DatabaseSetupNoticeProps {
  title?: string;
  detail?: string | null;
}

/**
 * Shown when Supabase is connected but the app schema (tables / RLS) has not
 * been applied yet — or when a brand profile row cannot be created.
 */
export function DatabaseSetupNotice({
  title = "Database setup required",
  detail,
}: DatabaseSetupNoticeProps) {
  return (
    <AppShell>
      <div className="mx-auto flex max-w-xl flex-col gap-6 py-16">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium tracking-[0.18em] text-foreground-muted uppercase">
            Setup
          </p>
          <h1 className="font-serif text-3xl text-foreground">{title}</h1>
          <p className="text-base leading-relaxed text-foreground/80">
            Your Supabase project is connected, but the Bespoke tables are missing or unreachable.
            Apply the schema once, then refresh this page.
          </p>
        </div>

        <ol className="flex list-decimal flex-col gap-3 border-t border-border pt-6 pl-5 text-sm leading-relaxed text-foreground/80">
          <li>
            Open your{" "}
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Supabase dashboard
            </a>{" "}
            → SQL Editor
          </li>
          <li>
            Paste and run the contents of{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 text-xs text-foreground">
              supabase/schema.sql
            </code>
          </li>
          <li>Refresh Brand Studio</li>
        </ol>

        {detail ? (
          <p className="rounded-md border border-border bg-secondary/60 px-4 py-3 text-xs leading-relaxed text-foreground-secondary">
            Technical detail: {detail}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/brand-studio">Try again</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
