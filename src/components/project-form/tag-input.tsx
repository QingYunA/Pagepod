"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type TagInputProps = {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
  addLabel: string;
  removeLabel: string;
  suggestions?: readonly string[];
  suggestionsLabel?: string;
};

function TagInput({
  tags,
  onChange,
  placeholder,
  addLabel,
  removeLabel,
  suggestions,
  suggestionsLabel,
}: TagInputProps) {
  const [draft, setDraft] = useState("");

  const addTag = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
      setDraft("");
    }
  };

  return (
    <div className="space-y-2">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs gap-1.5 px-2.5 py-1">
              <span>{tag}</span>
              <button
                type="button"
                aria-label={`${removeLabel} ${tag}`}
                onClick={() => onChange(tags.filter((item) => item !== tag))}
                className="hover:text-destructive text-muted-foreground ml-0.5 cursor-pointer"
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag(draft);
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-9 text-sm"
        />
        <Button type="button" variant="outline" onClick={() => addTag(draft)} className="h-9 text-sm shrink-0">
          {addLabel}
        </Button>
      </div>
      {suggestions && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span>{suggestionsLabel}</span>
          {suggestions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => addTag(item)}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              #{item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export { TagInput };
