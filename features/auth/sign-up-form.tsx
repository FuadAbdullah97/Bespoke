"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { signUpFormSchema, type SignUpFormValues } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface SignUpFormProps {
  onSuccess: () => void;
  /** Where the confirmation email link (and an immediate, no-confirmation sign-up) should land. Defaults to `/dashboard`. */
  redirectPath?: string;
}

export function SignUpForm({ onSuccess, redirectPath }: SignUpFormProps) {
  const { signUp } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: SignUpFormValues) {
    setFormError(null);
    setIsSubmitting(true);
    try {
      const result = await signUp(values, redirectPath);
      if (!result.success) {
        setFormError(result.errorMessage ?? "Unable to create your account. Please try again.");
        return;
      }
      if (result.user) {
        onSuccess();
      } else {
        setConfirmationSent(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmationSent) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-2 rounded-sm border border-success/30 bg-success/10 px-4 py-6 text-center text-sm text-success"
      >
        <p className="font-medium">Almost there — check your inbox.</p>
        <p className="text-success/80">
          We&apos;ve sent a confirmation link to finish creating your account.
        </p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="sign-up-email">Email</Label>
        <Input
          id="sign-up-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "sign-up-email-error" : undefined}
          {...register("email")}
        />
        {errors.email ? (
          <p id="sign-up-email-error" className="text-xs text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="sign-up-password">Password</Label>
        <Input
          id="sign-up-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "sign-up-password-error" : undefined}
          {...register("password")}
        />
        {errors.password ? (
          <p id="sign-up-password-error" className="text-xs text-destructive">
            {errors.password.message}
          </p>
        ) : (
          <p className="text-xs text-foreground-muted">
            8+ characters, with an uppercase letter, lowercase letter, and a number.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="sign-up-confirm-password">Confirm Password</Label>
        <Input
          id="sign-up-confirm-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword)}
          aria-describedby={errors.confirmPassword ? "sign-up-confirm-password-error" : undefined}
          {...register("confirmPassword")}
        />
        {errors.confirmPassword ? (
          <p id="sign-up-confirm-password-error" className="text-xs text-destructive">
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
        Create Free Account
      </Button>

      <p className="text-center text-xs text-foreground-muted">
        By continuing, you agree to Bespoke&apos;s Terms and Privacy Policy.
      </p>
    </form>
  );
}
