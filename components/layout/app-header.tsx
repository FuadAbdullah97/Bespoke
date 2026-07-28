"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";

import { cn } from "@/lib/utils";
import { PRIMARY_NAVIGATION } from "@/constants/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Must stay identical to `SiteHeader`'s height per the PRD's "Height should remain consistent" rule. */
export const APP_HEADER_HEIGHT_CLASS = "h-20";

/**
 * Fixed authenticated application header. Renders the six primary
 * navigation destinations from `constants/navigation.ts` plus a profile
 * dropdown for account and sign-out actions.
 */
export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, initialize, signOut } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  const initial = (user?.email ?? "?").charAt(0).toUpperCase();

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-border bg-background/90 shadow-soft-xs backdrop-blur-md",
        APP_HEADER_HEIGHT_CLASS,
      )}
    >
      <div className="container-app flex h-full items-center justify-between gap-6">
        <Link
          href="/dashboard"
          className="font-serif text-2xl font-semibold tracking-[-0.04em] text-foreground transition-opacity hover:opacity-80"
        >
          Bespoke
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_NAVIGATION.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold text-foreground-secondary transition-colors duration-150",
                  "hover:bg-accent hover:text-foreground",
                  isActive && "bg-secondary text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex size-9 items-center justify-center rounded-md text-foreground hover:bg-secondary lg:hidden" aria-label="Open navigation menu">
              <Menu className="size-4" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52 lg:hidden">
              {PRIMARY_NAVIGATION.map((item) => {
                const Icon = item.icon;
                return (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link href={item.href}>
                      <Icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              <Avatar>
                <AvatarFallback>{initial}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel className="truncate">{user?.email ?? "Your account"}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">Account</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
