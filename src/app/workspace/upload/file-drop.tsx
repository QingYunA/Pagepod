"use client";

import { useState } from "react";
import { UploadCloud, FileText, Upload, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

type FileDropProps = {
  file: File | null;
  onFile: (file: File) => void;
  onClear: () => void;
};

export function FileDrop({ file, onFile, onClear }: FileDropProps) {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onFile(dropped);
  };

  const handleDrag = (e: React.DragEvent, dragging: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(dragging);
  };

  return (
    <div>
      <label
        onDragOver={(e) => handleDrag(e, true)}
        onDragLeave={(e) => handleDrag(e, false)}
        onDrop={handleDrop}
        className={cn(
          "border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer text-center transition-all has-focus-visible:ring-2 has-focus-visible:ring-ring",
          isDragging
            ? "border-primary bg-accent/50 scale-[1.01]"
            : "border-input hover:border-foreground/40 bg-muted/10 hover:bg-muted/30"
        )}
      >
        <UploadCloud
          className={cn("w-10 h-10 mb-2 transition-colors", isDragging ? "text-primary" : "text-muted-foreground")}
        />
        <p className="text-sm font-medium text-foreground">
          {isDragging ? t.upload.dropActive : t.upload.dropIdle}
        </p>
        <p className="text-xs text-muted-foreground mt-1">{t.upload.supportedFormats}</p>

        <span className={cn(buttonVariants({ variant: "outline" }), "mt-4 h-9 text-sm gap-2")}>
          <Upload className="w-4 h-4" />
          <span>{t.upload.browseFiles}</span>
        </span>

        <input
          type="file"
          accept=".html,.htm,.zip"
          onChange={(e) => {
            const selected = e.target.files?.[0];
            if (selected) onFile(selected);
          }}
          className="sr-only"
        />
      </label>

      {file && (
        <div className="mt-3 flex items-center justify-between p-3.5 bg-muted/40 border border-border rounded-lg text-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-foreground shrink-0" />
            <span className="font-medium text-foreground truncate">{file.name}</span>
            <span className="text-muted-foreground shrink-0 font-mono text-xs">
              ({(file.size / 1024).toFixed(1)} KB)
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary" className="text-xs px-2 py-0.5 text-emerald-700 dark:text-emerald-400 font-medium">
              {t.upload.fileReady}
            </Badge>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-destructive"
              onClick={onClear}
              title={t.upload.removeFile}
              aria-label={t.upload.removeFile}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
