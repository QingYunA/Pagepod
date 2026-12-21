"use client";

import { Select } from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import type { EditableVisibility } from "./workspace-types";

interface VisibilitySelectProps {
  value: string;
  onChange: (visibility: EditableVisibility) => void;
  className?: string;
}

export default function VisibilitySelect({ value, onChange, className }: VisibilitySelectProps) {
  const { t } = useLanguage();

  const options = [
    { value: "public", label: t.workspace.visibilityPublic },
    { value: "private", label: t.workspace.visibilityPrivate },
    ...(value === "unlisted"
      ? [{ value: "unlisted", label: t.workspace.visibilityUnlisted }]
      : []),
  ];

  return (
    <Select
      aria-label={t.workspace.tableHeaderVisibility}
      value={value}
      onValueChange={(next) => {
        if (next === value) return;
        if (next === "public" || next === "private") onChange(next);
      }}
      options={options}
      className={cn("h-8 w-28 px-2.5 text-xs", className)}
    />
  );
}
