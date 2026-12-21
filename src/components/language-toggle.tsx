"use client";

import * as React from "react";
import { Languages } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
  const { t, locale, setLocale } = useLanguage();

  return (
    <Button
      variant="ghost"
      className="px-2.5 text-muted-foreground hover:text-foreground gap-1.5 shrink-0"
      onClick={() => setLocale(locale === "zh" ? "en" : "zh")}
      title={t.common.switchLanguage}
      aria-label={t.common.switchLanguage}
    >
      <Languages className="w-4 h-4" />
      <span>{locale === "zh" ? "EN" : "中"}</span>
    </Button>
  );
}
