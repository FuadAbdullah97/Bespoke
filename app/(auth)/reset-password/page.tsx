"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { resetPasswordFormSchema, type ResetPasswordFormValues } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingState } from "@/components/common/loading-state";

/**
 * Landed on after `/auth/callback` exchanges the recovery link's code for a
 * session. Relies on `useAuth` picking up that session (established via
 * cookies, so it's visible immediately) rather than parsing the URL itself.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, isLoading, updatePassword } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(values: ResetPasswordFormValues) {
    setFormError(null);
    setIsSubmitting(true);
    try {
      const result = await updatePassword(values.password);
      if (!result.success) {
        setFormError(result.message);
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1600);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <LoadingState message="Verifying your reset link…" />;
  }

  if (success) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="font-serif text-2xl text-foreground">Password updated</h1>
          <p className="text-sm text-foreground-secondary">Taking you to your dashboard…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="size-5 text-destructive" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="font-serif text-2xl text-foreground">This link has expired</h1>
          <p className="text-sm text-foreground-secondary">
            Password reset links are single use and expire quickly. Request a new one to continue.
          </p>
        </div>
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-serif text-3xl text-foreground">Set a new password</h1>
        <p className="text-sm text-foreground-secondary">Choose a strong password for {user.email}.</p>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reset-password">New Password</Label>
          <Input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "reset-password-error" : undefined}
            {...register("password")}
          />
          {errors.password ? (
            <p id="reset-password-error" className="text-xs text-destructive">
              {errors.password.message}
            </p>
          ) : (
            <p className="text-xs text-foreground-muted">
              8+ characters, with an uppercase letter, lowercase letter, and a number.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reset-confirm-password">Confirm Password</Label>
          <Input
            id="reset-confirm-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "reset-confirm-password-error" : undefined}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p id="reset-confirm-password-error" className="text-xs text-destructive">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-sm border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        ) : null}

        <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          Update Password
        </Button>
      </form>
    </div>
  );
}
