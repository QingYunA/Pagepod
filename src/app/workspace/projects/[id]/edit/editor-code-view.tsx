"use client";

import dynamic from "next/dynamic";
import { Code2, Loader2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

// CodeMirror (+ @codemirror/lang-html) is large. Load the whole editor only when the
// code tab actually renders, keeping it out of the route's initial client bundle.
const CodeMirror = dynamic(() => import("./code-editor"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center text-xs text-zinc-400 gap-2">
      <Loader2 className="w-4 h-4 animate-spin" />
    </div>
  ),
});

type EditorCodeViewProps = {
  slug: string;
  entryPath: string;
  isSingleHtml: boolean;
  code: string;
  onCodeChange: (code: string) => void;
  previewKey: number;
  previewLoading: boolean;
  onPreviewLoad: () => void;
  onRefreshPreview: () => void;
  onGoToMetadata: () => void;
};

export function EditorCodeView({
  slug,
  entryPath,
  isSingleHtml,
  code,
  onCodeChange,
  previewKey,
  previewLoading,
  onPreviewLoad,
  onRefreshPreview,
  onGoToMetadata,
}: EditorCodeViewProps) {
  const { t } = useLanguage();

  if (!isSingleHtml) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-background">
        <div className="p-3 rounded-full bg-muted text-muted-foreground mb-3">
          <Code2 className="w-6 h-6" />
        </div>
        <h2 className="text-sm font-semibold text-foreground">{t.editor.zipNoticeTitle}</h2>
        <p className="text-xs text-muted-foreground max-w-sm mt-1">{t.editor.zipNotice}</p>
        <Button variant="outline" size="sm" className="mt-4 text-xs" onClick={onGoToMetadata}>
          {t.editor.goToMetadata}
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full grid grid-cols-1 grid-rows-2 lg:grid-rows-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border">
      <div className="h-full min-h-0 flex flex-col bg-neutral-950 overflow-hidden">
        <div className="h-8 shrink-0 px-4 border-b border-neutral-800 flex items-center justify-between gap-3 bg-neutral-900 text-xs text-zinc-300">
          <span className="font-mono flex items-center gap-1.5 text-xs min-w-0">
            <Code2 className="w-3.5 h-3.5 shrink-0 text-sky-400" />
            <span className="truncate">{entryPath}</span>
          </span>
          <span className="shrink-0 text-xs text-zinc-400">{t.editor.codeEditorHint}</span>
        </div>
        <div className="flex-1 min-h-0 overflow-auto">
          <CodeMirror value={code} height="100%" theme="dark" onChange={onCodeChange} className="text-xs h-full" />
        </div>
      </div>

      <div className="h-full min-h-0 flex flex-col bg-background overflow-hidden">
        <div className="h-8 shrink-0 px-4 border-b border-border flex items-center justify-between text-xs text-muted-foreground bg-muted/20">
          <span className="text-xs">{t.editor.sandboxLivePreview}</span>
          <Button variant="ghost" size="sm" className="h-8 px-3 text-xs gap-1.5" onClick={onRefreshPreview}>
            <RotateCw className={cn("w-3.5 h-3.5", previewLoading && "animate-spin")} />
            <span>{t.editor.refreshPreview}</span>
          </Button>
        </div>
        <div className="flex-1 min-h-0 p-2 bg-neutral-950 relative overflow-hidden">
          {previewLoading && (
            <div className="absolute top-0 left-0 right-0 h-[2px] w-full z-20 overflow-hidden bg-muted/40">
              <div className="h-full bg-foreground dark:bg-zinc-200 animate-pulse w-full" />
            </div>
          )}

          <div
            className={cn(
              "absolute inset-2 z-10 flex flex-col items-center justify-center gap-2 rounded-md bg-neutral-950/90 backdrop-blur-xs transition-opacity duration-200",
              previewLoading ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            )}
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card/90 shadow-xs">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
              <span className="text-xs font-mono text-muted-foreground">{t.editor.initializingSandbox}</span>
            </div>
          </div>

          <iframe
            key={previewKey}
            src={`/raw/${slug}/`}
            title={t.editor.sandboxLivePreview}
            sandbox="allow-scripts allow-forms allow-downloads allow-popups allow-modals"
            allow="fullscreen; clipboard-write"
            allowFullScreen
            onLoad={onPreviewLoad}
            className={cn(
              "w-full h-full rounded-md bg-white border border-border transition-opacity duration-300",
              previewLoading ? "opacity-0" : "opacity-100"
            )}
          />
        </div>
      </div>
    </div>
  );
}
