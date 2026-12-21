"use client";

import { useState } from "react";
import { ArrowLeft, KeyRound, Loader2 } from "lucide-react";
import type { forgotPasswordAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n/context";

type ForgotState = Awaited<ReturnType<typeof forgotPasswordAction>> | null;

export function ForgotPasswordStep({
  state,
  formAction,
  isPending,
  onBack,
}: {
  state: ForgotState;
  formAction: (formData: FormData) => void;
  isPending: boolean;
  onBack: () => void;
}) {
  const { t, locale } = useLanguage();
  const [origin] = useState(() => (typeof window !== "undefined" ? window.location.origin : ""));

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2 text-center">
        <div className="w-10 h-10 rounded-full border border-border bg-muted/40 flex items-center justify-center mx-auto text-foreground">
          <KeyRound className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">
          {t.auth.forgotPasswordTitle}
        </h1>
        <p className="text-xs text-muted-foreground leading-relaxed px-2">
          {t.auth.forgotPasswordSubtitle}
        </p>
      </div>

      <form action={formAction} className="space-y-3.5">
        <input type="hidden" name="lang" value={locale} />
        <input type="hidden" name="origin" value={origin} />

        <div className="space-y-1.5">
          <label htmlFor="forgot-email" className="text-sm font-medium text-foreground">
            {t.auth.emailLabel}
          </label>
          <Input
            id="forgot-email"
            type="email"
            name="email"
            required
            autoFocus
            placeholder={t.auth.emailPlaceholder}
            className="h-9 text-sm"
          />
        </div>

        {state?.error && (
          <p role="alert" className="text-xs text-destructive font-medium text-center">
            {state.error}
          </p>
        )}

        {state?.success && (
          <div className="p-3 bg-muted/40 border border-border rounded-md text-xs text-foreground leading-relaxed text-center">
            {state.message || t.auth.resetLinkSent}
          </div>
        )}

        <Button
          type="submit"
          disabled={isPending || Boolean(state?.success)}
          className="w-full h-9 text-sm font-medium cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
              <span>{t.auth.sendingResetLink}</span>
            </>
          ) : (
            t.auth.sendResetLink
          )}
        </Button>
      </form>

      <div className="text-center">
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.auth.backToSignIn}</span>
        </button>
      </div>
    </div>
  );
}
