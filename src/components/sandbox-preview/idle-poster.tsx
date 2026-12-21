"use client";

import { AlertTriangle, FileCode2 } from "lucide-react";
import { CATEGORY_BACKGROUND_ICONS } from "./constants";

export function IdlePosterBackdrop({
  screenshot,
  title,
  category,
  onImageError,
}: {
  screenshot: string | null;
  title: string;
  category: string;
  onImageError: () => void;
}) {
  const BackgroundIcon = CATEGORY_BACKGROUND_ICONS[category] || FileCode2;

  if (screenshot) {
    return (
      <div className="absolute inset-0 overflow-hidden bg-neutral-950">
        <img
          src={screenshot}
          alt={title}
          width={640}
          height={360}
          loading="lazy"
          decoding="async"
          onError={onImageError}
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover/sandbox:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />
      </div>
    );
  }

  return (
    <>
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, #71717a 1px, transparent 0)",
          backgroundSize: "16px 16px",
        }}
      />

      <div className="absolute inset-0 flex items-center justify-center opacity-[0.07] pointer-events-none select-none">
        <BackgroundIcon className="w-32 h-32 stroke-[1]" />
      </div>

      <div className="absolute inset-3 rounded border border-neutral-800/60 bg-neutral-950/40 p-3 flex flex-col justify-between pointer-events-none">
        <div className="flex items-center justify-between opacity-30">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-700" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-700" />
          </div>
          <span className="text-xs font-mono text-neutral-500 tracking-wider">
            {category.toUpperCase()}
          </span>
        </div>

        <div className="space-y-1.5 opacity-20 my-auto">
          <div className="h-1 bg-neutral-700 rounded-full w-2/3" />
          <div className="h-1 bg-neutral-800 rounded-full w-4/5" />
          <div className="h-1 bg-neutral-800 rounded-full w-1/2" />
        </div>
      </div>
    </>
  );
}

export function LargeFileBadge({ sizeText }: { sizeText: string }) {
  return (
    <div className="absolute top-2.5 right-2.5 z-15 pointer-events-none">
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30 backdrop-blur-md shadow-xs">
        <AlertTriangle className="w-3 h-3" />
        <span>{sizeText}</span>
      </span>
    </div>
  );
}
