"use client";

import { useState, useActionState, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { loginWithEmailAction, forgotPasswordAction } from "@/app/actions/auth";
import { isClientCloudMode } from "@/lib/supabase/client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/page-container";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { useLanguage } from "@/lib/i18n/context";
import { CloudAuthStep, type AuthTab } from "./cloud-auth-step";
import { ForgotPasswordStep } from "./forgot-password-step";
import { ResetPasswordStep } from "./reset-password-step";
import { SelfHostStep } from "./self-host-step";
import { VerifyEmailStep } from "./verify-email-step";

type AuthStep = "auth" | "forgot" | "reset-password" | "verify";

function LoginForm() {
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/workspace";
  const errorParam = searchParams.get("error");
  const errorMsg = searchParams.get("msg");
  const stepParam = searchParams.get("step");
  const emailParam = searchParams.get("email") || "";
  const initialTab = searchParams.get("tab") === "signup" ? "signup" : "signin";
  const urlError = errorMsg || (errorParam && errorParam !== "oauth_exchange_failed" ? errorParam : null);

  const initialStep: AuthStep =
    stepParam === "reset-password"
      ? "reset-password"
      : stepParam === "forgot"
      ? "forgot"
      : stepParam === "verify" && Boolean(emailParam)
      ? "verify"
      : "auth";

  const [step, setStep] = useState<AuthStep>(initialStep);
  const [activeTab, setActiveTab] = useState<AuthTab>(initialTab);
  const [pendingEmail, setPendingEmail] = useState(emailParam);
  const [emailInput, setEmailInput] = useState(emailParam);
  const [dismissedErrorMsg, setDismissedErrorMsg] = useState<string | null>(null);
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [isCloud] = useState(() => isClientCloudMode());

  const [emailState, emailFormAction, isEmailPending] = useActionState(loginWithEmailAction, null);
  const [forgotState, forgotFormAction, isForgotPending] = useActionState(forgotPasswordAction, null);

  const currentEmailError = emailState?.error && emailState.error !== dismissedErrorMsg ? emailState.error : null;

  const isServerVerification = Boolean(emailState?.needsVerification && emailState.email);
  const effectiveStep: AuthStep = isServerVerification ? "verify" : step;
  const effectiveEmail = isServerVerification && emailState?.email ? emailState.email : pendingEmail;

  const switchStep = (nextStep: AuthStep, emailVal?: string) => {
    setStep(nextStep);
    try {
      const url = new URL(window.location.href);
      if (nextStep === "auth") {
        url.searchParams.delete("step");
        url.searchParams.delete("email");
      } else {
        url.searchParams.set("step", nextStep);
        if (emailVal) {
          url.searchParams.set("email", emailVal);
        }
      }
      window.history.replaceState({}, "", url.toString());
    } catch {
      // Safe fallback
    }
  };

  useEffect(() => {
    if (emailState?.needsVerification && emailState.email) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("step", "verify");
        url.searchParams.set("email", emailState.email);
        window.history.replaceState({}, "", url.toString());
      } catch {
        // Safe fallback
      }
    }
  }, [emailState]);

  const dismissEmailError = () => setDismissedErrorMsg(emailState?.error || "");

  if (isCloud && step === "forgot") {
    return (
      <ForgotPasswordStep
        state={forgotState}
        formAction={forgotFormAction}
        isPending={isForgotPending}
        onBack={() => switchStep("auth")}
      />
    );
  }

  if (isCloud && step === "reset-password") {
    return <ResetPasswordStep from={from} onBack={() => switchStep("auth")} />;
  }

  if (isCloud && effectiveStep === "verify") {
    return (
      <VerifyEmailStep
        email={effectiveEmail}
        from={from}
        startWithCooldown={isServerVerification}
        onBack={() => {
          setPendingEmail("");
          switchStep("auth");
        }}
      />
    );
  }

  if (isCloud) {
    return (
      <CloudAuthStep
        from={from}
        urlError={urlError}
        activeTab={activeTab}
        email={emailInput}
        signupPassword={signupPassword}
        signupConfirmPassword={signupConfirmPassword}
        error={currentEmailError}
        formAction={emailFormAction}
        isPending={isEmailPending}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setSignupPassword("");
          setSignupConfirmPassword("");
          dismissEmailError();
        }}
        onEmailChange={(value) => {
          setEmailInput(value);
          dismissEmailError();
        }}
        onPasswordChange={(value) => {
          if (activeTab === "signup") setSignupPassword(value);
          dismissEmailError();
        }}
        onConfirmPasswordChange={(value) => {
          setSignupConfirmPassword(value);
          dismissEmailError();
        }}
        onDismissError={dismissEmailError}
        onSwitchToSignIn={() => {
          setActiveTab("signin");
          dismissEmailError();
        }}
        onForgot={() => switchStep("forgot", emailInput)}
      />
    );
  }

  return <SelfHostStep from={from} />;
}

export default function LoginPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
      <header className="w-full border-b border-border/80 bg-background">
        <PageContainer className="h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 font-semibold tracking-tight text-sm text-foreground"
            >
              <BrandLogo size={24} className="w-6 h-6 shrink-0" decorative />
              <span>Pagepod</span>
            </Link>
            <div className="h-4 w-px bg-border" aria-hidden="true" />
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              render={<Link href="/" className="gap-1.5" />}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.auth.backHome}</span>
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </PageContainer>
      </header>

      <main className="flex-1 flex items-start sm:items-center justify-center bg-muted/30 px-4 py-10 sm:py-16">
        <Card className="w-full max-w-[26rem] p-6 sm:p-8">
          <Suspense fallback={<div className="text-center text-sm text-muted-foreground py-6">{t.auth.loading}</div>}>
            <LoginForm />
          </Suspense>
        </Card>
      </main>
    </div>
  );
}
