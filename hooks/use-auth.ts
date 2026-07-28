"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";

import { createClient, type TypedSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { rememberAuthNextPath } from "@/lib/auth/auth-next";
import type {
  AuthErrorCode,
  AuthResult,
  AuthUser,
  SignInFormValues,
  SignUpFormValues,
} from "@/types/auth";

function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email ?? null,
    createdAt: user.created_at,
    lastSignInAt: user.last_sign_in_at ?? null,
  };
}

/**
 * Best-effort mapping from Supabase's free-text auth error messages to a
 * stable `AuthErrorCode`. Supabase does not consistently expose a machine
 * code across versions, so we match on the documented message text.
 */
function toAuthErrorCode(message: string): AuthErrorCode {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) return "invalid_credentials";
  if (normalized.includes("email not confirmed")) return "email_not_confirmed";
  if (normalized.includes("already registered") || normalized.includes("already exists")) {
    return "email_already_registered";
  }
  if (normalized.includes("password") && (normalized.includes("weak") || normalized.includes("at least"))) {
    return "weak_password";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "rate_limited";
  }
  return "unknown";
}

const FRIENDLY_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  invalid_credentials: "That email or password doesn't look right. Please try again.",
  email_not_confirmed: "Please confirm your email address before signing in.",
  email_already_registered: "An account with this email already exists. Try signing in instead.",
  weak_password: "Please choose a stronger password (8+ characters, with a number and both cases).",
  rate_limited: "Too many attempts. Please wait a moment and try again.",
  unknown: "Something went wrong. Please try again.",
};

function failure(message: string): AuthResult {
  const errorCode = toAuthErrorCode(message);
  return {
    success: false,
    user: null,
    errorCode,
    errorMessage: FRIENDLY_ERROR_MESSAGES[errorCode],
  };
}

const NOT_CONFIGURED_RESULT: AuthResult = {
  success: false,
  user: null,
  errorCode: "unknown",
  errorMessage: "Sign in is not available right now. Please try again later.",
};

export interface RequestPasswordResetResult {
  success: boolean;
  message: string;
}

export interface UpdatePasswordResult {
  success: boolean;
  message: string;
}

export interface UseAuthResult {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isSupabaseConfigured: boolean;
  signIn: (values: SignInFormValues) => Promise<AuthResult>;
  signUp: (values: SignUpFormValues, redirectPath?: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<RequestPasswordResetResult>;
  updatePassword: (newPassword: string) => Promise<UpdatePasswordResult>;
}

/**
 * Client-side authentication state, backed by Supabase Auth.
 *
 * Degrades gracefully (always signed-out, actions fail with a clear message)
 * when Supabase credentials aren't configured — never a mock/bypassed
 * session — per the PRD's auth security rules.
 */
export function useAuth(): UseAuthResult {
  const configured = isSupabaseConfigured();
  const clientRef = useRef<TypedSupabaseClient | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(configured);

  if (configured && clientRef.current === null) {
    clientRef.current = createClient();
  }

  useEffect(() => {
    if (!configured || !clientRef.current) {
      setIsLoading(false);
      return;
    }
    const supabase = clientRef.current;
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      setUser(data.session?.user ? toAuthUser(data.session.user) : null);
      setIsLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setUser(session?.user ? toAuthUser(session.user) : null);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [configured]);

  const signIn = useCallback(
    async (values: SignInFormValues): Promise<AuthResult> => {
      if (!configured || !clientRef.current) return NOT_CONFIGURED_RESULT;
      const { data, error } = await clientRef.current.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });
      if (error) return failure(error.message);
      if (!data.user) return failure("unknown");
      const authUser = toAuthUser(data.user);
      setUser(authUser);
      return { success: true, user: authUser, errorCode: null, errorMessage: null };
    },
    [configured],
  );

  const signUp = useCallback(
    async (values: SignUpFormValues, redirectPath = "/dashboard"): Promise<AuthResult> => {
      if (!configured || !clientRef.current) return NOT_CONFIGURED_RESULT;
      rememberAuthNextPath(redirectPath);
      const emailRedirectTo =
        typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined;
      const { data, error } = await clientRef.current.auth.signUp({
        email: values.email,
        password: values.password,
        options: emailRedirectTo ? { emailRedirectTo } : undefined,
      });
      if (error) return failure(error.message);
      if (!data.user) return failure("unknown");
      const authUser = toAuthUser(data.user);
      // Email confirmation may be required before a session exists; reflect
      // whatever Supabase actually established rather than assuming signed-in.
      setUser(data.session ? authUser : null);
      return { success: true, user: data.session ? authUser : null, errorCode: null, errorMessage: null };
    },
    [configured],
  );

  const signOut = useCallback(async (): Promise<void> => {
    if (!configured || !clientRef.current) return;
    await clientRef.current.auth.signOut();
    setUser(null);
  }, [configured]);

  const requestPasswordReset = useCallback(
    async (email: string): Promise<RequestPasswordResetResult> => {
      if (!configured || !clientRef.current) {
        return { success: false, message: NOT_CONFIGURED_RESULT.errorMessage ?? "Unavailable." };
      }
      rememberAuthNextPath("/reset-password");
      const redirectTo =
        typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined;
      const { error } = await clientRef.current.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) return { success: false, message: failure(error.message).errorMessage ?? error.message };
      return { success: true, message: "Check your email for a password reset link." };
    },
    [configured],
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<UpdatePasswordResult> => {
      if (!configured || !clientRef.current) {
        return { success: false, message: NOT_CONFIGURED_RESULT.errorMessage ?? "Unavailable." };
      }
      const { data, error } = await clientRef.current.auth.updateUser({ password: newPassword });
      if (error) return { success: false, message: failure(error.message).errorMessage ?? error.message };
      if (data.user) setUser(toAuthUser(data.user));
      return { success: true, message: "Your password has been updated." };
    },
    [configured],
  );

  return {
    user,
    isLoading,
    isAuthenticated: user !== null,
    isSupabaseConfigured: configured,
    signIn,
    signUp,
    signOut,
    requestPasswordReset,
    updatePassword,
  };
}
