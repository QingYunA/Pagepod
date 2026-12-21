"use client";

import Link from "next/link";
import { ExternalLink, Play } from "lucide-react";
import { CARD_CIRCUMFERENCE, CARD_RADIUS, CHARGE_DURATION_MS } from "./constants";

export function PreviewCapsule({
  slug,
  isCharging,
  previewText,
  loadingText,
  openText,
  previewTip,
  openTip,
  onActivate,
  onHoverStart,
  onHoverEnd,
}: {
  slug: string;
  isCharging: boolean;
  previewText: string;
  loadingText: string;
  openText: string;
  previewTip: string;
  openTip: string;
  onActivate: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}) {
  return (
    <div className="relative z-20 flex items-center bg-neutral-900/90 hover:bg-neutral-900 text-neutral-200 border border-neutral-700/90 rounded-full p-1 shadow-xs backdrop-blur-md transition-colors duration-200 group-hover/sandbox:border-neutral-500">
      <button
        type="button"
        onClick={onActivate}
        onMouseEnter={onHoverStart}
        onMouseLeave={onHoverEnd}
        className="relative flex items-center gap-2 h-8 pl-3 pr-3.5 rounded-full text-xs font-medium text-neutral-200 hover:text-white hover:bg-neutral-800/80 transition-colors cursor-pointer overflow-hidden select-none"
        title={previewTip}
        aria-label={previewTip}
      >
        <div className="relative w-4.5 h-4.5 flex items-center justify-center shrink-0">
          <svg className="w-4.5 h-4.5 -rotate-90 transform" viewBox="0 0 28 28" aria-hidden="true">
            <circle
              cx="14"
              cy="14"
              r={CARD_RADIUS}
              fill="transparent"
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-neutral-700"
            />
            <circle
              cx="14"
              cy="14"
              r={CARD_RADIUS}
              fill="transparent"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray={CARD_CIRCUMFERENCE}
              strokeDashoffset={isCharging ? 0 : CARD_CIRCUMFERENCE}
              strokeLinecap="round"
              className="text-emerald-400 transition-[stroke-dashoffset]"
              style={{
                transitionDuration: isCharging ? `${CHARGE_DURATION_MS}ms` : "120ms",
                transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </svg>
          <Play className="w-3.5 h-3.5 fill-current ml-0.5 absolute text-neutral-300" />
        </div>
        <span className="text-xs">{isCharging ? loadingText : previewText}</span>
      </button>

      <div className="w-[1px] h-4 bg-neutral-700 shrink-0" />

      <Link
        href={`/p/${slug}`}
        target="_blank"
        className="flex items-center gap-1.5 h-8 pl-3 pr-3.5 rounded-full text-xs font-medium text-neutral-300 hover:text-white hover:bg-neutral-800/80 transition-colors cursor-pointer select-none"
        title={openTip}
      >
        <span className="text-xs">{openText}</span>
        <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
      </Link>
    </div>
  );
}
