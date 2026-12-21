"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { EmailErrorAlert } from "./email-error-alert";
import { OAuthButtons } from "./oauth-buttons";
import { PasswordInput } from "./password-input";

export type AuthTab = "signin" | "signup";

export function CloudAuthStep({
  from,
  urlError,
  activeTab,
  email,
  signupPassword,
  signupConfirmPassword,
  error,
  formAction,
  isPending,
  onTabChange,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onDismissError,
  onSwitchToSignIn,
  onForgot,
}: {
  from: string;
  urlError: string | null;
  activeTab: AuthTab;
  email: string;
  signupPassword: string;
  signupConfirmPassword: string;
  error: string | null;
  formAction: (formData: FormData) => void;
  isPending: boolean;
  onTabChange: (tab: AuthTab) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onDismissError: () => void;
  onSwitchToSignIn: () => void;
  onForgot: () => void;
}) {
  const { t, locale } = useLanguage();
  const isSignup = activeTab === "signup";
  const isPasswordMismatch =
    isSignup &&
    signupPassword.length > 0 &&
    signupConfirmPassword.length > 0 &&
    signupPassword !== signupConfirmPassword;

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label={`${t.auth.tabSignIn} / ${t.auth.tabSignUp}`}
        className="grid h-9 w-full grid-cols-2 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground"
      >
        {(["signin", "signup"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => onTabChange(tab)}
            className={cn(
              "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-[color,background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer",
              activeTab === tab && "bg-background text-foreground shadow-xs"
            )}
          >
            {tab === "signin" ? t.auth.tabSignIn : t.auth.tabSignUp}
          </button>
        ))}
      </div>

      <div className="flex flex-col space-y-1.5 text-center transition-all duration-200 ease-in-out">
        <h1 className="text-xl font-semibold tracking-tight">
          {isSignup ? t.auth.signupTitle : t.auth.loginTitle}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isSignup ? t.auth.signupSubtitle : t.auth.loginSubtitle}
        </p>
      </div>

      <OAuthButtons from={from} urlError={urlError} />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground font-mono">
            {t.auth.orDivider}
          </span>
        </div>
      </div>

      <form action={formAction} className="space-y-3.5">
        <input type="hidden" name="from" value={from} />
        <input type="hidden" name="isSignUp" value={String(isSignup)} />
        <input type="hidden" name="lang" value={locale} />

        <div className="space-y-1.5">
          <label htmlFor="login-email" className="text-sm font-medium text-foreground">
            {t.auth.emailLabel}
          </label>
          <Input
            id="login-email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            required
            autoFocus
            placeholder={t.auth.emailPlaceholder}
            className="h-9 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-sm font-medium text-foreground">
              {t.auth.passwordLabel}
            </label>
            {isSignup ? (
              <span className="text-xs text-muted-foreground">
                {t.auth.passwordMinNotice}
              </span>
            ) : (
              <button
                type="button"
                onClick={onForgot}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {t.auth.forgotPassword}
              </button>
            )}
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            value={isSignup ? signupPassword : undefined}
            onChange={(e) => onPasswordChange(e.target.value)}
            required
            minLength={6}
            autoComplete={isSignup ? "new-password" : "current-password"}
            className="h-9 text-sm pr-9"
          />
        </div>

        <div
          inert={!isSignup}
          className={cn(
            "grid transition-all duration-300 ease-in-out",
            isSignup
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0 pointer-events-none"
          )}
        >
          <div className="overflow-hidden space-y-1.5">
            <div className="flex items-center justify-between pt-0.5">
              <label htmlFor="login-confirm-password" className="text-sm font-medium text-foreground">
                {t.auth.confirmPasswordLabel}
              </label>
              {isPasswordMismatch && (
                <span className="text-xs text-destructive font-medium animate-in fade-in-0 duration-150">
                  {t.auth.passwordMismatch}
                </span>
              )}
            </div>
            <PasswordInput
              id="login-confirm-password"
              name="confirmPassword"
              value={signupConfirmPassword}
              onChange={(e) => onConfirmPasswordChange(e.target.value)}
              required={isSignup}
              minLength={isSignup ? 6 : undefined}
              autoComplete="new-password"
              className={cn(
                "h-9 text-sm pr-9 transition-colors",
                isPasswordMismatch && "border-destructive/60 focus-visible:ring-destructive/30"
              )}
            />
          </div>
        </div>

        {error && (
          <EmailErrorAlert
            error={error}
            onDismiss={onDismissError}
            onSwitchToSignIn={onSwitchToSignIn}
            onForgot={onForgot}
          />
        )}

        <Button
          type="submit"
          disabled={isPending || isPasswordMismatch}
          className="w-full h-9 text-sm font-medium cursor-pointer transition-all duration-150 active:scale-[0.99]"
        >
          {isPending ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>{isSignup ? t.auth.creatingAccount : t.auth.loading}</span>
            </span>
          ) : isSignup ? (
            t.auth.signupBtn
          ) : (
            t.auth.loginBtn
          )}
        </Button>
      </form>

      <div className="flex flex-col space-y-2 text-center text-xs">
        <p className="text-xs text-muted-foreground px-4 leading-relaxed">
          {t.auth.termsNotice}
        </p>
      </div>
    </div>
  );
}
