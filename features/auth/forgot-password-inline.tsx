"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { forgotPasswordFormSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface ForgotPasswordInlineProps {
  initialEmail: string;
  onDismiss: () => void;
}

/** Compact inline password-reset request, shown beneath the sign-in form per the PRD's "Forgot Password" requirement. */
export function ForgotPasswordInline({ initialEmail, onDismiss }: ForgotPasswordInlineProps) {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = forgotPasswordFormSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }
    setError(null);
    setStatus("submitting");
    const result = await requestPasswordReset(parsed.data.email);
    setStatus(result.success ? "sent" : "idle");
    if (!result.success) setError(result.message);
  }

  if (status === "sent") {
    return (
      <div
        role="status"
        className="flex items-start gap-2 rounded-sm border border-success/30 bg-success/10 px-3 py-2.5 text-sm text-success"
      >
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>Check your email for a password reset link.</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-sm border border-border bg-background-secondary p-3"
    >
      <Label htmlFor="forgot-password-email" className="text-xs">
        Reset your password
      </Label>
      <div className="flex gap-2">
        <Input
          id="forgot-password-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="h-9 text-sm"
          autoComplete="email"
        />
        <Button type="submit" size="sm" disabled={status === "submitting"}>
          {status === "submitting" ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
          Send
        </Button>
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <button
        type="button"
        onClick={onDismiss}
        className="self-start text-xs text-foreground-secondary underline-offset-4 hover:underline"
      >
        Cancel
      </button>
    </form>
  );
}
