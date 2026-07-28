"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { AuthPageFallback } from "@/components/auth/auth-page-fallback";
import { SignUpForm } from "@/features/auth/sign-up-form";

function sanitizeReturnUrl(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

function SignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawReturnUrl = searchParams.get("returnUrl");
  const returnUrl = sanitizeReturnUrl(rawReturnUrl);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-serif text-3xl text-foreground">Create your account</h1>
        <p className="text-sm text-foreground-secondary">
          Your review card generator stays free, forever. An account unlocks brand matching, saved
          designs, and unlimited history.
        </p>
      </div>

      <SignUpForm onSuccess={() => router.push(returnUrl)} redirectPath={returnUrl} />

      <p className="text-center text-sm text-foreground-secondary">
        Already have an account?{" "}
        <Link
          href={rawReturnUrl ? `/login?returnUrl=${encodeURIComponent(rawReturnUrl)}` : "/login"}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<AuthPageFallback />}>
      <SignupContent />
    </Suspense>
  );
}
