"use client";

import { useActionState, useState } from "react";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { resetPasswordAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/context";
import { PasswordInput } from "./password-input";

export function ResetPasswordStep({ from, onBack }: { from: string; onBack: () => void }) {
  const { t, locale } = useLanguage();
  const [state, formAction, isPending] = useActionState(resetPasswordAction, null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const isMismatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2 text-center">
        <div className="w-10 h-10 rounded-full border border-border bg-muted/40 flex items-center justify-center mx-auto text-foreground">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">
          {t.auth.setNewPasswordTitle}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed px-2">
          {t.auth.setNewPasswordSubtitle}
        </p>
      </div>

      <form action={formAction} className="space-y-3.5">
        <input type="hidden" name="from" value={from} />
        <input type="hidden" name="lang" value={locale} />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="new-password" className="text-sm font-medium text-foreground">
              {t.auth.newPasswordLabel}
            </label>
            <span className="text-xs text-muted-foreground">
              {t.auth.passwordMinNotice}
            </span>
          </div>
          <PasswordInput
            id="new-password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
            minLength={6}
            autoComplete="new-password"
            className="h-9 text-sm pr-9"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="confirm-new-password" className="text-sm font-medium text-foreground">
              {t.auth.confirmNewPasswordLabel}
            </label>
            {isMismatch && (
              <span className="text-xs text-destructive font-medium">
                {t.auth.passwordMismatch}
              </span>
            )}
          </div>
          <PasswordInput
            id="confirm-new-password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
            className={`h-9 text-sm pr-9 ${
              isMismatch ? "border-destructive/60 focus-visible:ring-destructive/30" : ""
            }`}
          />
        </div>

        {state?.error && (
          <p role="alert" className="text-xs text-destructive font-medium text-center">
            {state.error}
          </p>
        )}

        <Button
          type="submit"
          disabled={isPending || isMismatch}
          className="w-full h-9 text-sm font-medium cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
              <span>{t.auth.updatingPassword}</span>
            </>
          ) : (
            t.auth.updatePasswordBtn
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
