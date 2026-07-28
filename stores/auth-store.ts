"use client";

import { create } from "zustand";
import type { User } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { AuthUser } from "@/types/auth";

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthStoreState {
  user: AuthUser | null;
  status: AuthStatus;
  /** Guards against re-subscribing to Supabase auth changes on every mount. */
  initialized: boolean;
  initialize: () => void;
  signOut: () => Promise<void>;
}

function toAuthUser(user: User | null): AuthUser | null {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email ?? null,
    createdAt: user.created_at,
    lastSignInAt: user.last_sign_in_at ?? null,
  };
}

/**
 * Lightweight client-side session store for header/nav auth display.
 *
 * This intentionally does NOT own the source of truth for auth (Supabase
 * does). It mirrors the current session so components like `SiteHeader` and
 * `AppHeader` can render a profile avatar without each independently wiring
 * up `onAuthStateChange` listeners. Falls back to an "unauthenticated" state
 * whenever Supabase is not configured, so the header still renders in local
 * development without environment variables set.
 */
export const useAuthStore = create<AuthStoreState>((set, get) => ({
  user: null,
  status: "idle",
  initialized: false,

  initialize: () => {
    if (get().initialized) return;
    set({ initialized: true, status: "loading" });

    if (!isSupabaseConfigured()) {
      set({ status: "unauthenticated", user: null });
      return;
    }

    const supabase = createClient();

    supabase.auth.getSession().then(({ data }) => {
      set({
        user: toAuthUser(data.session?.user ?? null),
        status: data.session?.user ? "authenticated" : "unauthenticated",
      });
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      set({
        user: toAuthUser(session?.user ?? null),
        status: session?.user ? "authenticated" : "unauthenticated",
      });
    });
  },

  signOut: async () => {
    if (!isSupabaseConfigured()) {
      set({ user: null, status: "unauthenticated" });
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    set({ user: null, status: "unauthenticated" });
  },
}));
