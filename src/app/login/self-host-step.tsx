"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { loginAdmin } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/context";
import { PasswordInput } from "./password-input";

export function SelfHostStep({ from }: { from: string }) {
  const { t } = useLanguage();
  const [state, formAction, isPending] = useActionState(loginAdmin, null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-1.5 text-center">
        <h1 className="text-xl font-semibold tracking-tight">
          {t.auth.selfhostTitle}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t.auth.selfhostSubtitle}
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="from" value={from} />

        <div className="space-y-1.5">
          <label htmlFor="admin-password" className="text-sm font-medium text-foreground">
            {t.auth.adminPasswordLabel}
          </label>
          <PasswordInput
            id="admin-password"
            name="password"
            required
            autoFocus
            autoComplete="current-password"
            className="h-9 text-sm pr-9"
          />
          {state?.error && (
            <p role="alert" className="text-xs text-destructive font-medium">
              {state.error}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-9 text-sm font-medium cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
              <span>{t.auth.loading}</span>
            </>
          ) : (
            t.auth.selfhostBtn
          )}
        </Button>
      </form>
    </div>
  );
}
