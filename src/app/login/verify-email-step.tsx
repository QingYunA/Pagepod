"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, MailCheck, RefreshCw } from "lucide-react";
import { resendVerificationOtpAction, verifyEmailOtpAction } from "@/app/actions/auth";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n/context";

const RESEND_COOLDOWN_SECONDS = 60;

export function VerifyEmailStep({
  email,
  from,
  startWithCooldown,
  onBack,
}: {
  email: string;
  from: string;
  startWithCooldown: boolean;
  onBack: () => void;
}) {
  const { t } = useLanguage();
  const [state, formAction, isPending] = useActionState(verifyEmailOtpAction, null);
  const [otpToken, setOtpToken] = useState("");
  const [countdown, setCountdown] = useState(startWithCooldown ? RESEND_COOLDOWN_SECONDS : 0);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleBack = () => {
    setResendStatus(null);
    onBack();
  };

  const handleResendOtp = async () => {
    if (!email || countdown > 0 || isResending) return;
    setIsResending(true);
    setResendStatus(null);

    const supabase = createSupabaseClient();
    if (supabase) {
      try {
        const { error } = await supabase.auth.resend({
          type: "signup",
          email,
        });
        if (error) {
          setResendStatus(error.message);
        } else {
          setResendStatus(t.auth.resendSuccess);
          setCountdown(RESEND_COOLDOWN_SECONDS);
        }
      } catch (err: unknown) {
        setResendStatus((err as Error)?.message || t.auth.resendFailed);
      } finally {
        setIsResending(false);
      }
      return;
    }

    try {
      const res = await resendVerificationOtpAction(email);
      if (res && "error" in res && res.error) {
        setResendStatus(res.error);
      } else {
        setResendStatus(t.auth.resendSuccess);
        setCountdown(RESEND_COOLDOWN_SECONDS);
      }
    } catch (err: unknown) {
      setResendStatus((err as Error)?.message || t.auth.resendFailed);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2 text-center">
        <div className="w-10 h-10 rounded-full border border-border bg-muted/40 flex items-center justify-center mx-auto text-foreground">
          <MailCheck className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">
          {t.auth.verifyEmailTitle}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {t.auth.verifyEmailSubtitle.replace("{email}", email)}
        </p>
      </div>

      <div className="p-3 bg-muted/30 border border-border rounded-md text-xs text-muted-foreground leading-relaxed">
        {t.auth.verifyPrompt}
      </div>

      <form action={formAction} className="space-y-3.5">
        <input type="hidden" name="from" value={from} />
        <input type="hidden" name="email" value={email} />

        <div className="space-y-1.5">
          <label htmlFor="otp-token" className="text-sm font-medium text-foreground">
            {t.auth.otpCodeLabel}
          </label>
          <Input
            id="otp-token"
            name="token"
            type="text"
            inputMode="numeric"
            maxLength={10}
            value={otpToken}
            onChange={(e) => {
              const sanitized = e.target.value.replace(/[\s-]+/g, "").slice(0, 10);
              setOtpToken(sanitized);
            }}
            required
            autoFocus
            placeholder={t.auth.otpCodePlaceholder}
            className="h-10 text-center tracking-[0.25em] font-mono text-sm uppercase"
          />
        </div>

        {state?.error && (
          <p role="alert" className="text-xs text-destructive font-medium text-center">
            {state.error}
          </p>
        )}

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
            t.auth.verifyBtn
          )}
        </Button>
      </form>

      <div className="flex flex-col space-y-3 text-center text-xs pt-1">
        {resendStatus && (
          <p className="text-xs text-muted-foreground font-medium">
            {resendStatus}
          </p>
        )}

        <div className="flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={countdown > 0 || isResending}
            onClick={handleResendOtp}
            className="h-8 text-xs gap-1.5 cursor-pointer font-normal border-border"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isResending ? "animate-spin" : ""}`} />
            <span>
              {isResending
                ? t.auth.resending
                : countdown > 0
                ? t.auth.resendCountdown.replace("{seconds}", String(countdown))
                : t.auth.resendCode}
            </span>
          </Button>
        </div>

        <button
          type="button"
          onClick={handleBack}
          className="text-muted-foreground hover:text-foreground underline underline-offset-4 cursor-pointer text-xs"
        >
          {t.auth.changeEmail}
        </button>
      </div>
    </div>
  );
}
