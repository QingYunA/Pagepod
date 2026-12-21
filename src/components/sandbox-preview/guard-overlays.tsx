"use client";

import Link from "next/link";
import { AlertTriangle, ExternalLink, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type GuardTone = "timeout" | "error";

const TONE_CLASS: Record<GuardTone, { border: string; badge: string }> = {
  timeout: {
    border: "border-amber-500/30",
    badge: "bg-amber-500/10 text-amber-400",
  },
  error: {
    border: "border-red-500/30",
    badge: "bg-red-500/10 text-red-400",
  },
};

export function SandboxGuardOverlay({
  tone,
  message,
  retryText,
  openAnywayText,
  slug,
  onRetry,
}: {
  tone: GuardTone;
  message: string;
  retryText: string;
  openAnywayText: string;
  slug: string;
  onRetry: (e: React.MouseEvent) => void;
}) {
  const toneClass = TONE_CLASS[tone];
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center p-4 bg-neutral-950/95 border ${toneClass.border} text-center gap-2 z-25 animate-in fade-in duration-200`}
    >
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${toneClass.badge}`}>
        <AlertTriangle className="w-4 h-4" />
      </div>
      <p className="text-xs text-neutral-300 font-medium max-w-[240px] leading-relaxed">
        {message}
      </p>
      <div className="flex items-center gap-2 mt-1">
        <Button
          size="sm"
          variant="outline"
          onClick={onRetry}
          className="h-8 px-3 text-xs gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border-neutral-700"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{retryText}</span>
        </Button>
        <Button
          size="sm"
          className="h-8 px-3 text-xs gap-1.5 bg-neutral-100 hover:bg-white text-neutral-950 font-medium"
          render={<Link href={`/p/${slug}`} target="_blank" />}
        >
          <span>{openAnywayText}</span>
          <ExternalLink className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

export function LargeFileConfirmOverlay({
  slug,
  badgeText,
  sizeText,
  noticeText,
  continueText,
  openText,
  dismissText,
  onContinue,
  onDismiss,
}: {
  slug: string;
  badgeText: string;
  sizeText: string;
  noticeText: string;
  continueText: string;
  openText: string;
  dismissText: string;
  onContinue: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-4 bg-neutral-950/95 border border-amber-500/40 backdrop-blur-xs text-center gap-2 animate-in fade-in zoom-in-95 duration-150">
      <div className="w-8 h-8 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-400">
        <AlertTriangle className="w-4 h-4" />
      </div>
      <div className="space-y-0.5">
        <p className="text-xs font-semibold text-neutral-200">
          {badgeText} ({sizeText})
        </p>
        <p className="text-xs text-neutral-400 max-w-[220px] leading-relaxed">{noticeText}</p>
      </div>
      <div className="flex items-center gap-2 mt-1">
        <Button
          size="sm"
          variant="outline"
          onClick={onContinue}
          className="h-8 px-3 text-xs bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border-neutral-700"
        >
          <span>{continueText}</span>
        </Button>
        <Button
          size="sm"
          className="h-8 px-3 text-xs gap-1.5 bg-neutral-100 hover:bg-white text-neutral-950 font-medium"
          render={<Link href={`/p/${slug}`} target="_blank" />}
        >
          <span>{openText}</span>
          <ExternalLink className="w-3 h-3" />
        </Button>
      </div>
      <button
        onClick={onDismiss}
        className="absolute top-2.5 right-2.5 text-neutral-500 hover:text-neutral-300 p-1 cursor-pointer"
        title={dismissText}
        aria-label={dismissText}
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
