"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, X } from "lucide-react";
import { useIsSandboxActive, sandboxPool } from "@/lib/sandbox-pool";
import { useLanguage } from "@/lib/i18n/context";
import {
  CHARGE_DURATION_MS,
  TIMEOUT_DURATION_MS,
  formatSize,
  type SandboxPreviewProps,
} from "./constants";
import { SandboxGuardOverlay, LargeFileConfirmOverlay } from "./guard-overlays";
import { PreviewCapsule } from "./preview-capsule";
import { IdlePosterBackdrop, LargeFileBadge } from "./idle-poster";

export function CardPreview({
  slug,
  title,
  category = "tools",
  fileSize = 0,
  screenshotUrl,
  openRunnerText,
}: SandboxPreviewProps) {
  const { t, locale } = useLanguage();
  const isPoolActive = useIsSandboxActive(slug);
  const [isCharging, setIsCharging] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [hasTimedOut, setHasTimedOut] = useState(false);
  const [hasScriptError, setHasScriptError] = useState(false);
  const [showLargeFileConfirm, setShowLargeFileConfirm] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const effectiveScreenshot = screenshotUrl || `/screenshots/${slug}.png`;
  const activeScreenshot = !imgFailed ? effectiveScreenshot : null;

  const chargeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutTimerRef = useRef<NodeJS.Timeout | null>(null);

  const isLargeFile = fileSize > 2 * 1024 * 1024;
  const formattedFileSize = formatSize(fileSize);
  const defaultOpenText = openRunnerText || t.gallery.openDirect;

  const clearChargeTimer = useCallback(() => {
    if (chargeTimerRef.current) {
      clearTimeout(chargeTimerRef.current);
      chargeTimerRef.current = null;
    }
  }, []);

  const clearTimeoutTimer = useCallback(() => {
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isPoolActive) {
      setIframeLoaded(false);
      setHasTimedOut(false);
      setHasScriptError(false);
      setShowLargeFileConfirm(false);
      clearTimeoutTimer();
    }
  }, [isPoolActive, clearTimeoutTimer]);

  useEffect(() => {
    if (isPoolActive && !iframeLoaded) {
      clearTimeoutTimer();
      timeoutTimerRef.current = setTimeout(() => {
        setHasTimedOut(true);
      }, TIMEOUT_DURATION_MS);
    }
    return () => clearTimeoutTimer();
  }, [isPoolActive, iframeLoaded, clearTimeoutTimer, iframeKey]);

  useEffect(() => {
    return () => {
      clearChargeTimer();
      clearTimeoutTimer();
    };
  }, [clearChargeTimer, clearTimeoutTimer]);

  const triggerActivation = () => {
    if (isLargeFile && !showLargeFileConfirm) {
      setShowLargeFileConfirm(true);
      return;
    }
    setHasTimedOut(false);
    setHasScriptError(false);
    setShowLargeFileConfirm(false);
    sandboxPool.activate(slug);
  };

  const handlePreviewHoverStart = () => {
    if (isPoolActive) return;
    setIsCharging(true);
    clearChargeTimer();

    chargeTimerRef.current = setTimeout(() => {
      setIsCharging(false);
      triggerActivation();
    }, CHARGE_DURATION_MS);
  };

  const handlePreviewHoverEnd = () => {
    clearChargeTimer();
    setIsCharging(false);
  };

  const handleManualClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    clearChargeTimer();
    clearTimeoutTimer();
    sandboxPool.deactivate(slug);
    setIframeLoaded(false);
    setHasTimedOut(false);
    setHasScriptError(false);
    setShowLargeFileConfirm(false);
  };

  const handleRetry = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHasTimedOut(false);
    setHasScriptError(false);
    setIframeLoaded(false);
    setIframeKey((prev) => prev + 1);
  };

  return (
    <div className="relative aspect-video w-full bg-[#09090b] border-b border-border/60 overflow-hidden select-none group/sandbox">
      {isPoolActive && (
        <>
          {activeScreenshot && !iframeLoaded && !hasTimedOut && !hasScriptError && (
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
            key={iframeKey}
            src={`/raw/${slug}?preview=1`}
            title={title}
            tabIndex={-1}
            sandbox="allow-scripts"
            onLoad={() => {
              setIframeLoaded(true);
              setHasTimedOut(false);
            }}
            onError={() => {
              setHasScriptError(true);
            }}
            className={`w-[200%] h-[200%] origin-top-left scale-50 border-0 select-none bg-white transition-opacity duration-300 ${
              iframeLoaded && !hasTimedOut && !hasScriptError ? "opacity-100 pointer-events-none" : "opacity-0 pointer-events-none"
            }`}
          />

          {!iframeLoaded && !hasTimedOut && !hasScriptError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-950/85 backdrop-blur-xs text-neutral-400 z-10">
              <div className="absolute top-0 left-0 right-0 h-[2px] overflow-hidden bg-neutral-900 z-30 pointer-events-none">
                <div className="h-full bg-neutral-200/90 animate-pulse w-full" />
              </div>
              <Loader2 className="w-5 h-5 animate-spin text-neutral-300" />
              <span className="text-xs text-neutral-300">{t.gallery.loadingPreview}</span>
            </div>
          )}

          {hasTimedOut && !iframeLoaded && (
            <SandboxGuardOverlay
              tone="timeout"
              message={t.gallery.loadTimeout}
              retryText={t.gallery.retry}
              openAnywayText={t.gallery.openAnyway}
              slug={slug}
              onRetry={handleRetry}
            />
          )}

          {hasScriptError && (
            <SandboxGuardOverlay
              tone="error"
              message={t.gallery.scriptError}
              retryText={t.gallery.retry}
              openAnywayText={t.gallery.openAnyway}
              slug={slug}
              onRetry={handleRetry}
            />
          )}

          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 z-20">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-black/80 text-emerald-400 border border-emerald-500/30 backdrop-blur-md shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t.gallery.sandboxActive}</span>
            </span>

            <button
              onClick={handleManualClose}
              title={t.gallery.pause}
              aria-label={t.gallery.pause}
              className="p-1 rounded-full bg-black/80 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-700/80 backdrop-blur-md transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          <Link
            href={`/p/${slug}`}
            target="_blank"
            className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/80 hover:bg-neutral-900 text-neutral-200 hover:text-white text-xs font-medium border border-neutral-700/80 backdrop-blur-md transition-colors z-20 shadow-xs cursor-pointer"
            title={defaultOpenText}
          >
            <span>{defaultOpenText}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </>
      )}

      {!isPoolActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070709] transition-colors">
          <IdlePosterBackdrop
            screenshot={activeScreenshot}
            title={title}
            category={category}
            onImageError={() => setImgFailed(true)}
          />

          {isLargeFile && <LargeFileBadge sizeText={formattedFileSize} />}

          {showLargeFileConfirm && (
            <LargeFileConfirmOverlay
              slug={slug}
              badgeText={t.gallery.largeFileBadge}
              sizeText={formattedFileSize}
              noticeText={t.gallery.largeFileNotice}
              continueText={t.gallery.continuePreview}
              openText={defaultOpenText}
              dismissText={t.gallery.dismissNotice}
              onContinue={() => {
                setShowLargeFileConfirm(false);
                sandboxPool.activate(slug);
              }}
              onDismiss={() => setShowLargeFileConfirm(false)}
            />
          )}

          {!showLargeFileConfirm && (
            <PreviewCapsule
              slug={slug}
              isCharging={isCharging}
              previewText={t.gallery.preview}
              loadingText={locale === "zh" ? "载入中..." : "Loading..."}
              openText={defaultOpenText}
              previewTip={t.gallery.previewActionTip}
              openTip={locale === "zh" ? `在新标签页打开 ${title}` : `Open ${title} in new tab`}
              onActivate={triggerActivation}
              onHoverStart={handlePreviewHoverStart}
              onHoverEnd={handlePreviewHoverEnd}
            />
          )}
        </div>
      )}
    </div>
  );
}
