"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { signInFormSchema, type SignInFormValues } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ForgotPasswordInline } from "@/features/auth/forgot-password-inline";

export interface SignInFormProps {
  onSuccess: () => void;
}

export function SignInForm({ onSuccess }: SignInFormProps) {
  const { signIn } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  async function onSubmit(values: SignInFormValues) {
    setFormError(null);
    setIsSubmitting(true);
    try {
      const result = await signIn(values);
      if (!result.success) {
        setFormError(result.errorMessage ?? "Unable to sign in. Please try again.");
        return;
      }
      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="sign-in-email">Email</Label>
        <Input
          id="sign-in-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "sign-in-email-error" : undefined}
          {...register("email")}
        />
        {errors.email ? (
          <p id="sign-in-email-error" className="text-xs text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="sign-in-password">Password</Label>
          <button
            type="button"
            onClick={() => setShowForgotPassword((prev) => !prev)}
            className="text-xs font-medium text-foreground-secondary underline-offset-4 hover:text-foreground hover:underline"
          >
            Forgot password?
          </button>
        </div>
        <Input
          id="sign-in-password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "sign-in-password-error" : undefined}
          {...register("password")}
        />
        {errors.password ? (
          <p id="sign-in-password-error" className="text-xs text-destructive">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <Controller
          name="rememberMe"
          control={control}
          render={({ field }) => (
            <Checkbox
              id="sign-in-remember"
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
            />
          )}
        />
        <Label htmlFor="sign-in-remember" className="cursor-pointer font-normal text-foreground-secondary">
          Remember me
        </Label>
      </div>

      {showForgotPassword ? (
        <ForgotPasswordInline
          initialEmail={getValues("email")}
          onDismiss={() => setShowForgotPassword(false)}
        />
      ) : null}

      {formError ? (
        <div
          role="alert"
          className={cn(
            "flex items-start gap-2 rounded-sm border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive",
          )}
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        Sign In
      </Button>

      <p className="text-center text-xs text-foreground-muted">
        By continuing, you agree to Bespoke&apos;s Terms and Privacy Policy.
      </p>
    </form>
  );
}
