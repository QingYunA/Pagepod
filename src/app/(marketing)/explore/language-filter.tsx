"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/context";

export type LanguageFilterValue = "all" | "zh" | "en" | "other";

export function useLanguageFilter() {
  const { locale } = useLanguage();
  const [selected, setSelected] = useState<LanguageFilterValue | null>(null);
  const value: LanguageFilterValue = selected ?? (locale === "zh" ? "zh" : "en");
  return [value, setSelected] as const;
}

interface LanguageFilterProps {
  value: LanguageFilterValue;
  onChange: (value: LanguageFilterValue) => void;
}

export function LanguageFilter({ value, onChange }: LanguageFilterProps) {
  const { t } = useLanguage();
  const options: { id: LanguageFilterValue; label: string }[] = [
    { id: "all", label: t.gallery.languageAll },
    { id: "zh", label: t.gallery.languageZh },
    { id: "en", label: t.gallery.languageEn },
    { id: "other", label: t.gallery.languageOther },
  ];

  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-muted/30 p-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            "h-7 rounded-md px-3 text-xs font-medium transition-colors cursor-pointer",
            value === option.id
              ? "bg-background text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
