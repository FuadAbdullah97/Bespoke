"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { FolderHeart, Image as ImageIcon, Palette, Sparkles, UploadCloud, Zap } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SignInForm } from "@/features/auth/sign-in-form";
import { SignUpForm } from "@/features/auth/sign-up-form";

interface RegistrationBenefit {
  icon: LucideIcon;
  label: string;
}

/** Practical (never generic-marketing) benefits explained per the PRD's "Registration Benefits" section. */
const REGISTRATION_BENEFITS: RegistrationBenefit[] = [
  { icon: FolderHeart, label: "Save unlimited designs" },
  { icon: Palette, label: "Automatic brand color matching" },
  { icon: UploadCloud, label: "Upload your logo" },
  { icon: ImageIcon, label: "Import a logo from a URL" },
  { icon: Sparkles, label: "Unlock premium templates" },
  { icon: Zap, label: "Early access to future updates" },
];

export type AuthModalTab = "sign-up" | "sign-in";

export interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after a successful sign-in/sign-up. The caller's existing state (e.g. generator draft) is untouched. */
  onSuccess?: () => void;
  defaultTab?: AuthModalTab;
}

/**
 * Authentication gate modal. Explains the practical benefits of an account,
 * then lets the user sign in or sign up without ever leaving or resetting
 * the page they were on (e.g. mid-generator-session).
 */
export function AuthModal({ open, onOpenChange, onSuccess, defaultTab = "sign-up" }: AuthModalProps) {
  const [tab, setTab] = useState<AuthModalTab>(defaultTab);

  function handleOpenChange(next: boolean) {
    onOpenChange(next);
    if (next) setTab(defaultTab);
  }

  function handleSuccess() {
    onOpenChange(false);
    onSuccess?.();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">
            {tab === "sign-up" ? "Create your free account" : "Welcome back"}
          </DialogTitle>
          <DialogDescription>
            {tab === "sign-up"
              ? "Your core review card is always free. Create an account to unlock personalization."
              : "Sign in to continue where you left off."}
          </DialogDescription>
        </DialogHeader>

        {tab === "sign-up" ? (
          <ul className="grid grid-cols-1 gap-2 rounded-md bg-background-secondary p-4 sm:grid-cols-2">
            {REGISTRATION_BENEFITS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm text-foreground">
                <Icon className="size-4 shrink-0 text-foreground-secondary" aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <Tabs value={tab} onValueChange={(value) => setTab(value as AuthModalTab)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="sign-up">Create Account</TabsTrigger>
            <TabsTrigger value="sign-in">Sign In</TabsTrigger>
          </TabsList>
          <TabsContent value="sign-up">
            <SignUpForm onSuccess={handleSuccess} />
          </TabsContent>
          <TabsContent value="sign-in">
            <SignInForm onSuccess={handleSuccess} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
