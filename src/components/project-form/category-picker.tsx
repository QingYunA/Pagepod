"use client";

import { CATEGORY_ICONS, CATEGORY_IDS } from "@/lib/categories";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

type CategoryPickerProps = {
  label: string;
  value: string;
  onChange: (id: string) => void;
};

function CategoryPicker({ label, value, onChange }: CategoryPickerProps) {
  const { t } = useLanguage();

  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {CATEGORY_IDS.map((id) => {
        const Icon = CATEGORY_ICONS[id];
        const isSelected = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(id)}
            className={cn(
              "flex h-10 items-center justify-center gap-2 rounded-lg border px-2 text-sm font-medium transition-colors cursor-pointer",
              isSelected
                ? "bg-foreground text-background font-semibold border-foreground"
                : "bg-muted/20 border-border text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.categories[id]}</span>
          </button>
        );
      })}
    </div>
  );
}

export { CategoryPicker };
