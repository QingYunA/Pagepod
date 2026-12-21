"use client";

import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/lib/i18n/context";

type PasteEditorProps = {
  value: string;
  onChange: (value: string) => void;
};

export function PasteEditor({ value, onChange }: PasteEditorProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>{t.upload.htmlSourceLabel}</span>
        <span>{t.upload.autoExtractNotice}</span>
      </div>
      <Textarea
        rows={9}
        aria-label={t.upload.htmlSourceLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.upload.pastePlaceholder}
        className="bg-neutral-950 border-border font-mono resize-y text-neutral-200 placeholder:text-neutral-400 text-sm"
      />
    </div>
  );
}
