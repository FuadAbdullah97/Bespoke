"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { AuthPageFallback } from "@/components/auth/auth-page-fallback";
import { SignInForm } from "@/features/auth/sign-in-form";

function sanitizeReturnUrl(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawReturnUrl = searchParams.get("returnUrl");
  const returnUrl = sanitizeReturnUrl(rawReturnUrl);
  const callbackFailed = searchParams.get("error") === "auth_callback_failed";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-serif text-3xl text-foreground">Welcome back</h1>
        <p className="text-sm text-foreground-secondary">
          Sign in to access your brand, saved designs, and templates.
        </p>
      </div>

      {callbackFailed ? (
        <p
          role="alert"
          className="rounded-sm border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-center text-sm text-destructive"
        >
          That link has expired or already been used. Please sign in again.
          If you just signed up, open the confirmation email in the same browser you used to create the account.
        </p>
      ) : null}

      <SignInForm onSuccess={() => router.push(returnUrl)} />

      <p className="text-center text-sm text-foreground-secondary">
        Don&apos;t have an account?{" "}
        <Link
          href={rawReturnUrl ? `/signup?returnUrl=${encodeURIComponent(rawReturnUrl)}` : "/signup"}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthPageFallback />}>
      <LoginContent />
    </Suspense>
  );
}
