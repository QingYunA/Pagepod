"use client";

import { AlertCircle, KeyRound, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/context";

function isAccountExistsError(error: string) {
  return (
    error.includes("GitHub") ||
    error.includes("Google") ||
    error.includes("already associated") ||
    error.includes("已关联") ||
    error.includes("已被注册")
  );
}

export function EmailErrorAlert({
  error,
  onDismiss,
  onSwitchToSignIn,
  onForgot,
}: {
  error: string;
  onDismiss: () => void;
  onSwitchToSignIn: () => void;
  onForgot: () => void;
}) {
  const { t } = useLanguage();

  if (!isAccountExistsError(error)) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/30 bg-destructive/5 dark:bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2.5 animate-in fade-in-0 slide-in-from-top-1 duration-200"
      >
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span className="leading-relaxed flex-1 text-left">{error}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.common.close}
          className="text-muted-foreground hover:text-foreground text-xs p-0.5 cursor-pointer ml-1"
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="rounded-lg border border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/10 p-3 space-y-2.5 text-xs text-foreground animate-in fade-in-0 slide-in-from-top-2 duration-200"
    >
      <div className="flex items-start gap-2.5">
        <div className="p-1 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
          <AlertCircle className="w-4 h-4" />
        </div>
        <div className="flex-1 space-y-1 text-left">
          <p className="font-semibold text-foreground text-xs tracking-tight">
            {t.auth.accountExistsTitle}
          </p>
          <p className="text-muted-foreground text-xs leading-relaxed">
            {error}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-muted-foreground hover:text-foreground text-xs p-0.5 cursor-pointer ml-1"
          aria-label={t.common.close}
        >
          ×
        </button>
      </div>

      <div className="flex items-center gap-2 pt-1 border-t border-amber-500/20">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onSwitchToSignIn}
          className="h-8 text-xs font-medium px-2.5 bg-background hover:bg-muted border-border cursor-pointer gap-1.5 shadow-xs"
        >
          <LogIn className="w-3.5 h-3.5 text-muted-foreground" />
          <span>{t.auth.actionSignInNow}</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onForgot}
          className="h-8 text-xs text-muted-foreground hover:text-foreground cursor-pointer gap-1.5"
        >
          <KeyRound className="w-3.5 h-3.5 text-muted-foreground" />
          <span>{t.auth.actionSetPassword}</span>
        </Button>
      </div>
    </div>
  );
}
