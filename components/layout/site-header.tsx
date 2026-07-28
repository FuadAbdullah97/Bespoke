"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";

import { cn } from "@/lib/utils";
import { HERO_COPY } from "@/constants/copy";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Public marketing nav. Kept intentionally short — see PRD "Header" spec. */
const SITE_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Templates", href: "/templates" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

/** Fixed header height. Must stay identical to `AppHeader` per the PRD's "Height should remain consistent" rule. */
export const SITE_HEADER_HEIGHT_CLASS = "h-20";

function UserMenu() {
  const { user, signOut } = useAuthStore();
  const router = useRouter();

  if (!user) return null;

  const initial = (user.email ?? "?").charAt(0).toUpperCase();

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
        <Avatar>
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="truncate">{user.email ?? "Your account"}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard">Dashboard</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/designs">My Designs</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">Account Settings</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface SiteHeaderProps {
  /** Transparent over a dark hero until the page scrolls. */
  immersive?: boolean;
}

/**
 * Fixed marketing/public header. Premium, minimal: wordmark, nav links,
 * and a single primary CTA — or a profile avatar once signed in.
 */
export function SiteHeader({ immersive = false }: SiteHeaderProps) {
  const pathname = usePathname();
  const { user, status, initialize } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!immersive) return;

    function onScroll() {
      setScrolled(window.scrollY > 24);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [immersive]);

  const isAuthenticated = status === "authenticated" && user;
  const onDark = immersive && !scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-200",
        SITE_HEADER_HEIGHT_CLASS,
        onDark
          ? "border-b border-transparent bg-transparent"
          : "border-b border-border bg-background/85 backdrop-blur-md",
      )}
    >
      <div className="container-landing flex h-full items-center justify-between gap-6">
        <Link
          href="/"
          className={cn(
            "font-serif text-2xl tracking-tight transition-opacity hover:opacity-80",
            onDark ? "text-[#F4EFE6]" : "text-foreground",
          )}
        >
          Bespoke
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {SITE_NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors duration-150",
                  onDark
                    ? cn(
                        "text-[#F4EFE6]/65 hover:text-[#F4EFE6]",
                        isActive && "text-[#F4EFE6]",
                      )
                    : cn(
                        "text-foreground-secondary hover:text-foreground",
                        isActive && "text-foreground",
                      ),
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn("size-9 md:hidden", onDark && "text-[#F4EFE6] hover:bg-[#F4EFE6]/10 hover:text-[#F4EFE6]")}
                aria-label="Open navigation menu"
              >
                <Menu className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44 md:hidden">
              {SITE_NAV_LINKS.map((link) => (
                <DropdownMenuItem key={link.href} asChild>
                  <Link href={link.href}>{link.label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {isAuthenticated ? (
            <UserMenu />
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  onDark && "text-[#F4EFE6] hover:bg-[#F4EFE6]/10 hover:text-[#F4EFE6]",
                )}
                asChild
              >
                <Link href="/login">Sign In</Link>
              </Button>
              {pathname !== "/generator" ? (
                <Button
                  size="sm"
                  className={cn(
                    onDark && "bg-[#F4EFE6] text-[#12100E] hover:bg-white active:bg-[#E8E0D4]",
                  )}
                  asChild
                >
                  <Link href="/generator">{HERO_COPY.primaryCta}</Link>
                </Button>
              ) : null}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
