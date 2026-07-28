import Link from "next/link";

import packageJson from "@/package.json";
import { FOOTER_LINKS } from "@/constants/navigation";

/**
 * Minimal footer shared by both marketing and authenticated app shells.
 *
 * Per the PRD: privacy, terms, contact, copyright, and app version only —
 * no marketing content belongs here.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <div className="container-landing flex flex-col items-center gap-4 py-8 text-sm sm:flex-row sm:justify-between">
        <p className="text-foreground-secondary">© {year} Bespoke. All rights reserved.</p>

        <nav aria-label="Legal" className="flex items-center gap-6">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-foreground-secondary transition-colors duration-150 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="text-xs text-foreground-muted">v{packageJson.version}</p>
      </div>
    </footer>
  );
}
