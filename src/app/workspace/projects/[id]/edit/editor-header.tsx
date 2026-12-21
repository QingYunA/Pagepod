"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  Camera,
  Check,
  Code2,
  ExternalLink,
  Eye,
  Languages,
  Loader2,
  MoreHorizontal,
  Moon,
  Save,
  Settings,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

export type EditorTab = "code" | "settings";

type EditorHeaderProps = {
  title: string;
  slug: string;
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  isSaving: boolean;
  savedSuccess: boolean;
  capturingScreenshot: boolean;
  onSave: () => void;
  onScreenshot: () => void;
};

export function EditorHeader({
  title,
  slug,
  activeTab,
  onTabChange,
  isSaving,
  savedSuccess,
  capturingScreenshot,
  onSave,
  onScreenshot,
}: EditorHeaderProps) {
  const { t, locale, setLocale } = useLanguage();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const TitleTag = activeTab === "code" ? "h1" : "p";

  const tabs = [
    { id: "code", icon: Code2, label: t.editor.tabCodePreview },
    { id: "settings", icon: Settings, label: t.editor.tabMetadata },
  ] as const;

  return (
    <header className="shrink-0 border-b border-border bg-background px-3 py-2 sm:px-4 flex flex-wrap items-center gap-x-3 gap-y-2 lg:h-12 lg:flex-nowrap lg:py-0">
      <div className="flex min-w-0 flex-1 items-center gap-2 lg:flex-none">
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground hover:text-foreground"
          aria-label={t.editor.backToProjects}
          title={t.editor.backToProjects}
          render={<Link href="/workspace" prefetch={true} />}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <TitleTag className="min-w-0 truncate text-sm font-semibold text-foreground lg:max-w-[14rem]">
          {title || t.editor.editProjectTitle}
        </TitleTag>
        <span className="hidden shrink-0 font-mono text-xs text-muted-foreground xl:inline">/p/{slug}</span>
      </div>

      <div
        className="order-last grid w-full grid-cols-2 gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5 lg:order-none lg:mx-auto lg:flex lg:w-auto lg:max-w-sm lg:flex-1"
      >
        {tabs.map(({ id, icon: Icon, label }) => (
          <Button
            key={id}
            aria-pressed={activeTab === id}
            variant={activeTab === id ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onTabChange(id)}
            className={cn(
              "h-8 flex-1 gap-1.5 rounded-md px-3 text-xs font-medium",
              activeTab !== id && "text-foreground/70"
            )}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </Button>
        ))}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="hidden items-center gap-2 xl:flex">
          <LanguageToggle />
          <ThemeToggle />
          <div className="mx-1 h-4 w-px bg-border" />
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 text-xs font-medium"
            render={<Link href={`/p/${slug}`} target="_blank" />}
          >
            <Eye className="w-3.5 h-3.5 mr-1" />
            <span>{t.editor.openInRunner}</span>
            <ExternalLink className="w-3 h-3 ml-1" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onScreenshot}
            disabled={capturingScreenshot || isSaving}
            className="h-8 gap-1.5 px-3 text-xs font-medium"
            title={t.editor.updateScreenshotTitle}
          >
            {capturingScreenshot ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
            <span>{t.editor.updateScreenshot}</span>
          </Button>
        </div>

        <Button size="sm" onClick={onSave} disabled={isSaving} className="h-8 px-3 text-xs font-medium">
          {savedSuccess ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-300 dark:text-emerald-600" />
              <span>{t.editor.saved}</span>
            </>
          ) : isSaving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{t.editor.saving}</span>
            </>
          ) : (
            <>
              <Save className="w-3.5 h-3.5" />
              <span>{t.editor.saveChanges}</span>
            </>
          )}
        </Button>

        <div className="xl:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={t.editor.moreActions}
                  title={t.editor.moreActions}
                />
              }
            >
              <MoreHorizontal className="w-4 h-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuItem render={<Link href={`/p/${slug}`} target="_blank" />}>
                <Eye />
                <span>{t.editor.openInRunner}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onScreenshot} disabled={capturingScreenshot || isSaving}>
                {capturingScreenshot ? <Loader2 className="animate-spin" /> : <Camera />}
                <span>{t.editor.updateScreenshot}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setLocale(locale === "zh" ? "en" : "zh")}>
                <Languages />
                <span>{locale === "zh" ? "English" : "中文"}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setTheme(isDark ? "light" : "dark")}>
                {isDark ? <Sun /> : <Moon />}
                <span>{isDark ? t.editor.switchToLight : t.editor.switchToDark}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
