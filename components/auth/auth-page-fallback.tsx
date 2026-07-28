/** Visible placeholder while auth pages that depend on `useSearchParams` hydrate. */
export function AuthPageFallback() {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-center" aria-busy="true">
      <p className="text-sm text-foreground-secondary">Loading…</p>
    </div>
  );
}
