"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, ExternalLink, Key, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLanguage } from "@/lib/i18n/context";

interface SettingsShellProps {
  active: "security" | "tokens";
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
}

export function SettingsShell({ active, title, description, children }: SettingsShellProps) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
      <header className="sticky top-0 z-30 w-full border-b border-border/80 bg-background/95 backdrop-blur-xs">
        <PageContainer size="narrow" className="h-14 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 gap-1.5 text-muted-foreground hover:text-foreground"
            aria-label={t.settings.backToWorkspace}
            render={<Link href="/workspace" prefetch={true} />}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{t.settings.backToWorkspace}</span>
          </Button>

          <div className="flex items-center gap-1.5">
            <LanguageToggle />
            <ThemeToggle />
            <div className="h-4 w-px bg-border mx-1" />
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              aria-label={t.tokens.interactiveDocs}
              render={<Link href="/api/docs" target="_blank" />}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.tokens.interactiveDocs}</span>
              <ExternalLink className="w-3 h-3 text-muted-foreground hidden sm:inline" />
            </Button>
          </div>
        </PageContainer>
      </header>

      <PageContainer as="main" size="narrow" className="flex-1 py-8">
        <PageHeader title={title} description={description} className="pb-4" />

        <nav
          aria-label={t.settings.title}
          className="flex items-center gap-2 border-b border-border pb-3 mb-6"
        >
          {active === "security" ? (
            <Button variant="secondary" size="sm" aria-current="page" className="cursor-default">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.settings.tabSecurity}</span>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              render={<Link href="/workspace/settings" />}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.settings.tabSecurity}</span>
            </Button>
          )}
          {active === "tokens" ? (
            <Button variant="secondary" size="sm" aria-current="page" className="cursor-default">
              <Key className="w-3.5 h-3.5" />
              <span>{t.settings.tabTokens}</span>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              render={<Link href="/workspace/settings/tokens" />}
            >
              <Key className="w-3.5 h-3.5" />
              <span>{t.settings.tabTokens}</span>
            </Button>
          )}
        </nav>

        <div className="flex flex-col gap-6">{children}</div>
      </PageContainer>
    </div>
  );
}
