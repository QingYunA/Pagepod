"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ExternalLink, Loader2, Play, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import {
  CELL_CIRCUMFERENCE,
  CELL_RADIUS,
  CHARGE_DURATION_MS,
  type SandboxPreviewProps,
} from "./constants";

export function CellPreview({
  slug,
  title,
  screenshotUrl,
  openRunnerText,
  icon: CustomIcon,
}: SandboxPreviewProps) {
  const { t } = useLanguage();
  const [isCharging, setIsCharging] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [isCellActive, setIsCellActive] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const effectiveScreenshot = screenshotUrl || `/screenshots/${slug}.png`;
  const activeScreenshot = !imgFailed ? effectiveScreenshot : null;

  const chargeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const isOverPopoverRef = useRef(false);

  const defaultOpenText = openRunnerText || t.gallery.openDirect;

  useEffect(() => {
    setMounted(true);
  }, []);

  const clearChargeTimer = useCallback(() => {
    if (chargeTimerRef.current) {
      clearTimeout(chargeTimerRef.current);
      chargeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearChargeTimer();
  }, [clearChargeTimer]);

  const updatePopoverPosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popoverHeight = 170;
    const popoverWidth = 288;

    const top = rect.top > popoverHeight + 16 ? rect.top - popoverHeight - 8 : rect.bottom + 8;
    const left = Math.max(16, Math.min(window.innerWidth - popoverWidth - 16, rect.left));
    setPopoverPos({ top, left });
  };

  const handleManualClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    clearChargeTimer();
    setIsCellActive(false);
    setIframeLoaded(false);
  };

  const DisplayIcon = CustomIcon || Play;

  return (
    <div
      ref={triggerRef}
      onMouseEnter={() => {
        if (!isCellActive) {
          updatePopoverPosition();
          setIsCharging(true);
          clearChargeTimer();
          chargeTimerRef.current = setTimeout(() => {
            setIsCharging(false);
            setIsCellActive(true);
          }, CHARGE_DURATION_MS);
        }
      }}
      onMouseLeave={() => {
        clearChargeTimer();
        setIsCharging(false);
        setTimeout(() => {
          if (!isOverPopoverRef.current) {
            setIsCellActive(false);
            setIframeLoaded(false);
          }
        }, 50);
      }}
      className="w-14 aspect-video rounded overflow-hidden bg-neutral-900/90 border border-border/80 shrink-0 relative flex items-center justify-center cursor-pointer select-none group/cell shadow-2xs hover:border-neutral-500 transition-colors"
    >
      {activeScreenshot ? (
        <img
          src={activeScreenshot}
          alt=""
          aria-hidden="true"
          width={640}
          height={360}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-top opacity-50 group-hover/cell:opacity-80 transition-opacity"
        />
      ) : (
        <div className="absolute inset-0 bg-neutral-950/40" />
      )}

      {/* Mini Progress Circle */}
      <svg
        className="w-7 h-7 -rotate-90 transform absolute"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r={CELL_RADIUS}
          fill="transparent"
          stroke="currentColor"
          strokeWidth="2"
          className="text-neutral-800"
        />
        <circle
          cx="12"
          cy="12"
          r={CELL_RADIUS}
          fill="transparent"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray={CELL_CIRCUMFERENCE}
          strokeDashoffset={isCharging || isCellActive ? 0 : CELL_CIRCUMFERENCE}
          strokeLinecap="round"
          className="text-neutral-200 transition-all"
          style={{
            transitionDuration: isCharging ? `${CHARGE_DURATION_MS}ms` : "150ms",
            transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      </svg>

      <div className="relative z-10 text-neutral-400 group-hover/cell:text-neutral-200 transition-colors">
        <DisplayIcon className="w-3.5 h-3.5" />
      </div>

      <Link
        href={`/p/${slug}`}
        target="_blank"
        className="absolute inset-0 z-20"
        title={`${defaultOpenText}: ${title}`}
      />

      {/* Floating Sandboxed Preview Popover */}
      {isCellActive && mounted && typeof document !== "undefined" && createPortal(
        <div
          onMouseEnter={() => {
            isOverPopoverRef.current = true;
          }}
          onMouseLeave={() => {
            isOverPopoverRef.current = false;
            setIsCellActive(false);
            setIframeLoaded(false);
          }}
          style={{ top: popoverPos.top, left: popoverPos.left }}
          className="fixed z-[9999] w-72 aspect-video bg-neutral-950 border border-neutral-700 rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        >
          {activeScreenshot && !iframeLoaded && (
            <img
              src={activeScreenshot}
              alt=""
              aria-hidden="true"
              width={640}
              height={360}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-top opacity-50 pointer-events-none"
            />
          )}
          <iframe
            src={`/raw/${slug}?preview=1`}
            title={title}
            tabIndex={-1}
            sandbox="allow-scripts"
            onLoad={() => setIframeLoaded(true)}
            className={`w-[200%] h-[200%] origin-top-left scale-50 border-0 pointer-events-none select-none bg-white transition-opacity duration-300 ${
              iframeLoaded ? "opacity-100" : "opacity-0"
            }`}
          />

          {!iframeLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-950/90 text-neutral-400">
              <div className="absolute top-0 left-0 right-0 h-[2px] overflow-hidden bg-neutral-900 z-30 pointer-events-none">
                <div className="h-full bg-neutral-200/90 animate-pulse w-full" />
              </div>
              <Loader2 className="w-5 h-5 animate-spin text-neutral-300" />
              <span className="text-xs">{t.gallery.loadingPreview}</span>
            </div>
          )}

          {/* Status Pill */}
          <div className="absolute top-2.5 left-2.5 pointer-events-none z-20">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-black/80 text-emerald-400 border border-emerald-500/30 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t.gallery.sandboxActive}</span>
            </span>
          </div>

          {/* Close Button */}
          <button
            onClick={handleManualClose}
            title={t.gallery.closePreview}
            aria-label={t.gallery.closePreview}
            className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/80 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700 transition-colors z-30"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Quick Open Button */}
          <Link
            href={`/p/${slug}`}
            target="_blank"
            className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/80 hover:bg-neutral-900 text-neutral-200 hover:text-white text-xs font-medium border border-neutral-700 backdrop-blur-md transition-colors z-20"
          >
            <span>{defaultOpenText}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>,
        document.body
      )}
    </div>
  );
}
