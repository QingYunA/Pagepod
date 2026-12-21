"use client";

import React, { useState, useRef, useCallback, useEffect, useId } from "react";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import {
  UploadCloud,
  Upload,
  ArrowDownToLine,
  FileCode2,
  Code2,
  Link as LinkIcon,
  Check,
  Copy,
  ExternalLink,
  AlertTriangle,
  Loader2,
  Lock,
  Globe,
  Zap,
  UserCheck,
  Trash2,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { BorderTrail } from "@/components/motion/border-trail";
import { CursorSpotlight } from "@/components/motion/cursor-spotlight";
import { scanForSecrets, type SecretFinding } from "@/lib/security/secret-guard";
import { submitGuestUpload } from "@/app/actions/guest";
import type { GuestUploadErrorCode } from "@/lib/services/guest-upload";
import { useLanguage } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/translations";
import { trackEvent } from "@/lib/analytics";
import { saveGuestClaim, GUEST_CLAIMED_EVENT } from "@/lib/storage/guest-claim";

const MAX_GUEST_BYTES = 2 * 1024 * 1024;

type UploadSource = "file" | "paste";

const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

const SPRING_GENTLE = {
  type: "spring" as const,
  stiffness: 300,
  damping: 26,
};

function getErrorMessage(
  code: GuestUploadErrorCode,
  isZh: boolean,
  resetSeconds?: number
): string {
  switch (code) {
    case "rate_limited": {
      const minutes = Math.max(1, Math.ceil((resetSeconds ?? 60) / 60));
      return isZh
        ? `上传次数已达每小时上限，请约 ${minutes} 分钟后重试，或登录后不限次数。`
        : `Hourly upload limit reached. Try again in about ${minutes} min, or sign in for unlimited uploads.`;
    }
    case "too_large":
      return isZh
        ? "内容超过 2MB 访客上限，请登录后上传更大的文件。"
        : "Content exceeds the 2MB guest limit. Please sign in to upload larger files.";
    case "empty":
      return isZh ? "内容为空，请提供有效的 HTML。" : "Content is empty. Please provide valid HTML.";
    case "invalid":
      return isZh ? "HTML 内容无效，请检查后重试。" : "The HTML content is invalid. Please check it and try again.";
    case "policy_blocked":
      return isZh ? "该内容未通过平台安全策略，无法托管。" : "This content was blocked by platform policy.";
    case "secret_confirm":
      return isZh ? "检测到疑似密钥，请确认后再上传。" : "A potential secret was detected. Please confirm before uploading.";
    default:
      return isZh ? "上传失败，请稍后重试。" : "Upload failed. Please try again later.";
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function InstantUploadCard({ initialLocale }: { initialLocale?: Locale }) {
  const { locale: clientLocale } = useLanguage();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const locale = !mounted && initialLocale ? initialLocale : (clientLocale || initialLocale || "en");
  const isZh = locale === "zh";

  const [isDragging, setIsDragging] = useState(false);
  const [isWindowDragging, setIsWindowDragging] = useState(false);
  const [isDropHovered, setIsDropHovered] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [visibility, setVisibility] = useState<"unlisted" | "public">("unlisted");
  const [inputMode, setInputMode] = useState<UploadSource>("file");
  const [uploadedResult, setUploadedResult] = useState<{
    slug: string;
    url: string;
    title: string;
    claimToken?: string;
    accessToken?: string;
    visibility?: "public" | "unlisted";
    isDirectClaimed?: boolean;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pasteText, setPasteText] = useState("");
  const [pendingSecretFile, setPendingSecretFile] = useState<{
    content: string;
    source: UploadSource;
    file?: File;
    finding: SecretFinding;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const windowDragDepthRef = useRef(0);
  const zoneDragDepthRef = useRef(0);
  const fileInputId = useId();

  // Dynamically sync status if guest upload is claimed while staying on current page
  useEffect(() => {
    const handleClaimed = (e: Event) => {
      const customEvent = e as CustomEvent<{ resolvedSlugs?: string[] }>;
      const resolvedSlugs = customEvent.detail?.resolvedSlugs || [];
      setUploadedResult((prev) => {
        if (!prev) return null;
        if (resolvedSlugs.length === 0 || resolvedSlugs.includes(prev.slug)) {
          return { ...prev, isDirectClaimed: true };
        }
        return prev;
      });
    };

    window.addEventListener(GUEST_CLAIMED_EVENT, handleClaimed);
    return () => window.removeEventListener(GUEST_CLAIMED_EVENT, handleClaimed);
  }, []);

  const saveClaimToStorage = (slug: string, claimToken: string) => {
    saveGuestClaim({ slug, claimToken });
  };

  const processContent = useCallback(
    async ({
      content,
      source,
      file,
      force = false,
    }: {
      content: string;
      source: UploadSource;
      file?: File;
      force?: boolean;
    }) => {
      setErrorMsg(null);

      try {
        const sizeBytes = file ? file.size : new Blob([content]).size;

        // Client-side instant pre-flight secret leak scan
        if (!force) {
          const finding = scanForSecrets(content);
          if (finding) {
            trackEvent("drop_html_secret_blocked", {
              secret_type: finding.type,
              visibility,
              source,
            });
            setPendingSecretFile({ content, source, file, finding });
            return;
          }
        }

        setIsPending(true);
        const formData = new FormData();
        if (source === "file" && file) {
          formData.append("file", file);
        } else {
          formData.append("htmlContent", content);
        }
        formData.append("visibility", visibility);

        const res = await submitGuestUpload(formData, force);
        if (!res.success) {
          const code: GuestUploadErrorCode = res.errorCode || "server_error";
          trackEvent("drop_html_failed", { reason: code, visibility, source });
          setErrorMsg(getErrorMessage(code, isZh, res.rateLimitResetInSeconds));
        } else if (res.slug && res.url) {
          trackEvent("drop_html_success", {
            visibility: res.visibility || visibility,
            file_size_kb: Math.round(sizeBytes / 1024),
            source,
          });
          const resolvedVisibility = res.visibility || visibility;
          setUploadedResult({
            slug: res.slug,
            url: res.url,
            title: res.title || res.slug,
            claimToken: res.claimToken,
            accessToken: res.accessToken,
            visibility: res.visibility,
            isDirectClaimed: res.isDirectClaimed,
          });
          if (res.claimToken) {
            saveClaimToStorage(res.slug, res.claimToken);
          }

          // Best-effort auto copy; user activation may have expired after the awaited action.
          try {
            await navigator.clipboard.writeText(`${window.location.origin}${res.url}`);
            setCopied(true);
            trackEvent("drop_html_auto_copy", { ok: true, visibility: resolvedVisibility });
          } catch {
            trackEvent("drop_html_auto_copy", { ok: false, visibility: resolvedVisibility });
          }
        }
      } catch {
        trackEvent("drop_html_failed", { reason: "exception", source });
        setErrorMsg(
          isZh ? "上传过程中出现意外错误，请重试。" : "An unexpected error occurred during upload."
        );
      } finally {
        setIsPending(false);
      }
    },
    [visibility, isZh]
  );

  const processUpload = useCallback(
    async (file: File) => {
      setErrorMsg(null);

      if (!file.name.toLowerCase().endsWith(".html") && !file.name.toLowerCase().endsWith(".htm")) {
        trackEvent("drop_html_failed", { reason: "invalid_extension", source: "file" });
        setErrorMsg(
          isZh
            ? "访客快速托管仅支持单个 .html 文件（最大 2MB）。zip 压缩包请登录后上传。"
            : "Guest quick-host only supports single .html files (max 2MB). Please sign in for zip bundles."
        );
        return;
      }

      if (file.size > MAX_GUEST_BYTES) {
        trackEvent("drop_html_failed", { reason: "file_too_large", size_bytes: file.size, source: "file" });
        setErrorMsg(
          isZh
            ? "文件超过 2MB 访客上限，请登录后上传更大的文件。"
            : "File exceeds 2MB guest limit. Please sign in to upload larger files."
        );
        return;
      }

      let content: string;
      try {
        content = await file.text();
      } catch {
        trackEvent("drop_html_failed", { reason: "exception", source: "file" });
        setErrorMsg(isZh ? "无法读取该文件。" : "Could not read the file.");
        return;
      }
      await processContent({ content, source: "file", file });
    },
    [processContent, isZh]
  );

  // Window-level file drag awareness to highlight the upload stage as soon as a file enters the viewport
  useEffect(() => {
    const hasFiles = (e: DragEvent) =>
      Array.from(e.dataTransfer?.types ?? []).includes("Files");

    const onWindowDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      windowDragDepthRef.current += 1;
      setIsWindowDragging(true);
    };

    const onWindowDragLeave = () => {
      windowDragDepthRef.current = Math.max(0, windowDragDepthRef.current - 1);
      if (windowDragDepthRef.current === 0) {
        setIsWindowDragging(false);
      }
    };

    const onWindowDrop = () => {
      windowDragDepthRef.current = 0;
      zoneDragDepthRef.current = 0;
      setIsWindowDragging(false);
      setIsDragging(false);
    };

    window.addEventListener("dragenter", onWindowDragEnter);
    window.addEventListener("dragleave", onWindowDragLeave);
    window.addEventListener("drop", onWindowDrop);

    return () => {
      window.removeEventListener("dragenter", onWindowDragEnter);
      window.removeEventListener("dragleave", onWindowDragLeave);
      window.removeEventListener("drop", onWindowDrop);
    };
  }, []);

  // Global paste shortcut: let users press Ctrl/Cmd+V anywhere on the landing page to paste HTML or an HTML file
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      if (uploadedResult || isPending) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        void processUpload(files[0]);
        return;
      }

      const text = e.clipboardData?.getData("text/plain")?.trim();
      if (text && /^<(!doctype|html|head|body|div|main|section|script|style|svg)\b/i.test(text)) {
        e.preventDefault();
        setInputMode("paste");
        setPasteText(text);
        setErrorMsg(null);
      }
    };

    window.addEventListener("paste", handleGlobalPaste);
    return () => window.removeEventListener("paste", handleGlobalPaste);
  }, [uploadedResult, isPending, processUpload]);

  const handlePasteSubmit = useCallback(async () => {
    setErrorMsg(null);
    if (!pasteText.trim()) {
      trackEvent("drop_html_failed", { reason: "empty", source: "paste" });
      setErrorMsg(getErrorMessage("empty", isZh));
      return;
    }
    if (new Blob([pasteText]).size > MAX_GUEST_BYTES) {
      trackEvent("drop_html_failed", { reason: "file_too_large", source: "paste" });
      setErrorMsg(getErrorMessage("too_large", isZh));
      return;
    }
    await processContent({ content: pasteText, source: "paste" });
  }, [pasteText, processContent, isZh]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    zoneDragDepthRef.current += 1;
    setIsDragging(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  }, [isDragging]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    zoneDragDepthRef.current = Math.max(0, zoneDragDepthRef.current - 1);
    if (zoneDragDepthRef.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      zoneDragDepthRef.current = 0;
      windowDragDepthRef.current = 0;
      setIsDragging(false);
      setIsWindowDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        setInputMode("file");
        void processUpload(e.dataTransfer.files[0]);
      }
    },
    [processUpload]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void processUpload(e.target.files[0]);
      e.target.value = "";
    }
  };

  const handleCopyLink = async () => {
    if (!uploadedResult) return;
    const fullUrl = `${window.location.origin}${uploadedResult.url}`;
    trackEvent("drop_html_copy_link", {
      visibility: uploadedResult.visibility || "unlisted",
    });
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const pasteBytes = pasteText ? new Blob([pasteText]).size : 0;
  const stageHighlighted = isDragging || isWindowDragging;

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full max-w-4xl mx-auto">
        {/* Secret Leak Warning Dialog */}
        <AnimatePresence initial={false}>
          {pendingSecretFile && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="mb-4 p-4 rounded-xl border border-amber-500/40 bg-amber-500/5 text-foreground text-left space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-amber-600 dark:text-amber-400">
                    {isZh ? "检测到代码疑似包含私有密钥" : "Potential Secret Detected in Code"}
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    {isZh
                      ? `发现 ${pendingSecretFile.finding.label} (${pendingSecretFile.finding.snippet})。${
                          visibility === "unlisted"
                            ? "尽管该项目配置为口令保护，仍强烈建议在分享前清除敏感信息，避免密钥泄露。"
                            : "公开项目将在画廊向全球展示，公开私有密钥可能导致非预期的 API 账单扣费。"
                        }`
                      : `Found ${pendingSecretFile.finding.label} (${pendingSecretFile.finding.snippet}). ${
                          visibility === "unlisted"
                            ? "Although protected by an access token, it is strongly advised to remove keys before sharing."
                            : "Guest uploads with public showcase are visible to everyone. Publishing keys may lead to unauthorized API charges."
                        }`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 justify-end pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 text-xs border-border/80"
                  onClick={() => {
                    trackEvent("drop_html_secret_choice", {
                      action: "cancel",
                      secret_type: pendingSecretFile.finding.type,
                    });
                    setPendingSecretFile(null);
                  }}
                >
                  {isZh ? "取消并清理文件" : "Cancel & Clean File"}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="h-8 px-3 text-xs"
                  onClick={() => {
                    const pending = pendingSecretFile;
                    trackEvent("drop_html_secret_choice", {
                      action: "force",
                      secret_type: pending.finding.type,
                    });
                    setPendingSecretFile(null);
                    void processContent({
                      content: pending.content,
                      source: pending.source,
                      file: pending.file,
                      force: true,
                    });
                  }}
                >
                  {isZh ? "我已知晓风险，继续上传" : "I Understand, Upload Anyway"}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary Focal Upload Stage */}
        <div
          ref={stageRef}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`group/stage relative rounded-2xl border bg-card upload-stage-shadow transition-[border-color,box-shadow,transform] duration-200 overflow-hidden ${
            stageHighlighted
              ? "border-foreground ring-4 ring-foreground/10"
              : "border-border hover:border-foreground/30"
          }`}
        >
          {/* Monochrome precision border beam & pointer sheen */}
          <BorderTrail size={128} duration={9} active={stageHighlighted || isPending} />
          <CursorSpotlight containerRef={stageRef} size={380} />

          <input
            id={fileInputId}
            ref={fileInputRef}
            type="file"
            accept=".html,.htm"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Top Console Bar: Mode Switcher + Visibility Selector */}
          {!uploadedResult && (
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-5 py-2.5 border-b border-border/80 bg-muted/40">
              {/* Left: Input Mode Tabs */}
              <div
                className="inline-flex items-center p-0.5 rounded-lg border border-border/80 bg-background/80 select-none"
                role="tablist"
                aria-label={isZh ? "上传方式" : "Upload method"}
              >
                {(
                  [
                    {
                      id: "file" as const,
                      icon: Upload,
                      label: isZh ? "上传文件" : "Upload File",
                    },
                    {
                      id: "paste" as const,
                      icon: Code2,
                      label: isZh ? "粘贴代码" : "Paste HTML",
                    },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = inputMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      disabled={isPending}
                      onClick={() => {
                        setInputMode(tab.id);
                        setErrorMsg(null);
                      }}
                      className={`relative flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="upload-mode-pill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-md bg-muted border border-border/80 shadow-xs"
                        />
                      )}
                      <Icon className="relative z-10 w-3.5 h-3.5" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Right: Visibility Segmented Toggle */}
              <div
                className="inline-flex items-center p-0.5 rounded-lg border border-border/80 bg-background/80 select-none"
                role="radiogroup"
                aria-label={isZh ? "访问权限" : "Access visibility"}
              >
                {(
                  [
                    {
                      id: "unlisted" as const,
                      icon: Lock,
                      label: isZh ? "仅凭链接访问" : "Link only",
                    },
                    {
                      id: "public" as const,
                      icon: Globe,
                      label: isZh ? "公开到画廊" : "Public gallery",
                    },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = visibility === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={isPending}
                      onClick={() => setVisibility(opt.id)}
                      className={`relative flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="upload-visibility-pill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-md bg-muted border border-border/80 shadow-xs"
                        />
                      )}
                      <Icon className="relative z-10 w-3.5 h-3.5" />
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stage Body */}
          <div className="relative z-10 p-3.5 sm:p-5">
            <AnimatePresence mode="wait" initial={false}>
              {!uploadedResult ? (
                inputMode === "file" ? (
                  <motion.div
                    key="file-dropzone"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    className="space-y-3"
                  >
                    {/* Interactive Dashed Drop Canvas */}
                    <motion.div
                      animate={{
                        scale: isDragging ? 0.992 : 1,
                      }}
                      transition={SPRING_SNAPPY}
                      onMouseEnter={() => setIsDropHovered(true)}
                      onMouseLeave={() => setIsDropHovered(false)}
                      onClick={(e) => {
                        if (isPending) return;
                        const target = e.target as HTMLElement;
                        if (target.closest("button, a, input, textarea, label")) return;
                        fileInputRef.current?.click();
                      }}
                      className={`relative flex flex-col items-center justify-center text-center rounded-xl border-2 border-dashed px-5 py-9 sm:px-8 sm:py-11 transition-colors duration-200 cursor-pointer ${
                        isDragging
                          ? "border-foreground bg-foreground/[0.045]"
                          : isWindowDragging
                            ? "border-foreground/60 bg-muted/50"
                            : "border-zinc-300 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-900/50 hover:border-foreground/50 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/80"
                      }`}
                    >
                      {/* Animated Stacked HTML File Visual Cue */}
                      <div className="relative flex items-center justify-center h-16 w-36 mb-5 select-none pointer-events-none">
                        {/* Left wing micro-card */}
                        <motion.div
                          aria-hidden="true"
                          animate={
                            isDragging
                              ? { x: -12, y: 2, rotate: -4, scale: 0.94, opacity: 0.95 }
                              : isDropHovered
                                ? { x: -34, y: -2, rotate: -13, scale: 1, opacity: 1 }
                                : { x: -24, y: 3, rotate: -8, scale: 0.96, opacity: 0.8 }
                          }
                          transition={SPRING_GENTLE}
                          className="absolute w-11 h-12 rounded-lg border border-border bg-background/95 shadow-xs p-2 flex flex-col justify-between"
                        >
                          <div className="flex items-center gap-0.5">
                            <span className="w-1 h-1 rounded-full bg-zinc-400 dark:bg-zinc-500" />
                            <span className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                          </div>
                          <div className="space-y-1">
                            <div className="h-1 w-6 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                            <div className="h-1 w-4 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                            <div className="h-1 w-5 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                          </div>
                        </motion.div>

                        {/* Right wing micro-card */}
                        <motion.div
                          aria-hidden="true"
                          animate={
                            isDragging
                              ? { x: 12, y: 2, rotate: 4, scale: 0.94, opacity: 0.95 }
                              : isDropHovered
                                ? { x: 34, y: -2, rotate: 13, scale: 1, opacity: 1 }
                                : { x: 24, y: 3, rotate: 8, scale: 0.96, opacity: 0.8 }
                          }
                          transition={SPRING_GENTLE}
                          className="absolute w-11 h-12 rounded-lg border border-border bg-background/95 shadow-xs flex items-center justify-center text-muted-foreground"
                        >
                          <FileCode2 className="w-4 h-4" />
                        </motion.div>

                        {/* Center focal upload badge */}
                        <motion.div
                          animate={
                            isDragging
                              ? { y: -4, scale: 1.08 }
                              : isDropHovered
                                ? { y: -3, scale: 1.03 }
                                : { y: 0, scale: 1 }
                          }
                          transition={SPRING_SNAPPY}
                          className={`relative z-10 w-14 h-14 rounded-xl border flex items-center justify-center shadow-sm transition-colors duration-200 ${
                            isDragging
                              ? "border-foreground bg-foreground text-background"
                              : "border-border bg-background text-foreground"
                          }`}
                        >
                          {isPending ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                          ) : isDragging ? (
                            <motion.div
                              animate={{ y: [0, 3, 0] }}
                              transition={{ repeat: Infinity, duration: 0.9, ease: "easeInOut" }}
                            >
                              <ArrowDownToLine className="w-6 h-6" />
                            </motion.div>
                          ) : (
                            <UploadCloud className="w-6 h-6" />
                          )}
                          <span
                            className={`absolute -bottom-2 px-1.5 py-0.5 rounded border font-mono text-xs leading-none tracking-tight ${
                              isDragging
                                ? "bg-background text-foreground border-foreground/40"
                                : "bg-card text-foreground border-border shadow-xs"
                            }`}
                          >
                            .html
                          </span>
                        </motion.div>
                      </div>

                      {/* Headline & Direct Instruction */}
                      <div className="space-y-1.5 max-w-lg">
                        <h2 className="text-lg sm:text-xl font-semibold text-foreground tracking-tight">
                          {isPending
                            ? isZh
                              ? "正在部署至安全沙箱..."
                              : "Deploying to hardened sandbox..."
                            : isDragging
                              ? isZh
                                ? "松开鼠标，立即生成分享链接"
                                : "Release to generate your shareable link"
                              : isZh
                                ? "将 HTML 文件拖到这里，或点击上传"
                                : "Drop your HTML file here, or click to upload"}
                        </h2>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {isDragging
                            ? isZh
                              ? "文件将在隔离沙箱中即刻运行，链接自动复制"
                              : "Your file will run immediately in an isolated sandbox"
                            : isZh
                              ? "支持从桌面直接拖入 .html 文件，或按 Ctrl+V 快捷粘贴源码"
                              : "Drag any .html file from desktop, or press Ctrl+V to paste code"}
                        </p>
                      </div>

                      {/* Primary & Secondary Action Buttons */}
                      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full sm:w-auto">
                        <Button
                          type="button"
                          size="lg"
                          disabled={isPending}
                          className="h-11 px-6 text-sm font-semibold gap-2 w-full sm:w-auto shadow-xs cursor-pointer"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          {isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>{isZh ? "正在生成链接..." : "Generating Link..."}</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4" />
                              <span>{isZh ? "选择 HTML 文件" : "Select HTML File"}</span>
                            </>
                          )}
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          disabled={isPending}
                          className="h-11 px-5 text-sm font-medium gap-2 w-full sm:w-auto bg-background cursor-pointer"
                          onClick={() => {
                            setInputMode("paste");
                            setErrorMsg(null);
                          }}
                        >
                          <Code2 className="w-4 h-4 text-muted-foreground" />
                          <span>{isZh ? "粘贴 HTML 代码" : "Paste HTML Code"}</span>
                        </Button>
                      </div>

                      {/* Minimal Fact Constraints Strip */}
                      <div className="mt-6 pt-4 border-t border-border/60 w-full max-w-md flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-foreground" />
                          <span>{isZh ? "无需登录" : "No sign-in"}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <FileCode2 className="w-3.5 h-3.5 text-foreground" />
                          <span>{isZh ? "单文件最大 2MB" : "Single HTML up to 2MB"}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-foreground" />
                          <span>{isZh ? "3 秒生成链接" : "Ready in 3s"}</span>
                        </span>
                      </div>
                    </motion.div>

                    {errorMsg && (
                      <p className="text-xs text-destructive font-medium px-3.5 py-2 rounded-lg bg-destructive/10 border border-destructive/20 text-center animate-shake">
                        {errorMsg}
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="paste-editor"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    className="space-y-3 text-left"
                  >
                    <div className="rounded-xl border border-border bg-muted/20 overflow-hidden">
                      <div className="flex items-center justify-between px-3.5 py-2 border-b border-border/80 bg-muted/40">
                        <div className="flex items-center gap-2 text-xs font-mono text-foreground">
                          <FileCode2 className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>index.html</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="font-mono">
                            {formatBytes(pasteBytes)} / 2 MB
                          </span>
                          {pasteText && (
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => setPasteText("")}
                              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{isZh ? "清空" : "Clear"}</span>
                            </button>
                          )}
                        </div>
                      </div>
                      <Textarea
                        value={pasteText}
                        onChange={(e) => setPasteText(e.target.value)}
                        onKeyDown={(e) => {
                          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && pasteText.trim() && !isPending) {
                            e.preventDefault();
                            void handlePasteSubmit();
                          }
                        }}
                        disabled={isPending}
                        rows={8}
                        spellCheck={false}
                        placeholder={
                          isZh
                            ? "<!DOCTYPE html>\n<html>\n  <body>在此粘贴完整的 HTML 代码...</body>\n</html>"
                            : "<!DOCTYPE html>\n<html>\n  <body>Paste your full HTML code here...</body>\n</html>"
                        }
                        className="font-mono text-xs sm:text-sm border-0 rounded-none bg-transparent focus-visible:ring-0 resize-y min-h-[196px] p-3.5"
                      />
                    </div>

                    {errorMsg && (
                      <p className="text-xs text-destructive font-medium px-3.5 py-2 rounded-lg bg-destructive/10 border border-destructive/20 text-center animate-shake">
                        {errorMsg}
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-0.5">
                      <span className="text-xs text-muted-foreground">
                        {isZh
                          ? "支持 Ctrl/Cmd + Enter 快捷发布，或直接拖入 .html 文件"
                          : "Press Ctrl/Cmd + Enter to publish, or drop an .html file anytime"}
                      </span>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Button
                          type="button"
                          variant="outline"
                          size="default"
                          disabled={isPending}
                          className="flex-1 sm:flex-initial cursor-pointer"
                          onClick={() => setInputMode("file")}
                        >
                          {isZh ? "返回文件上传" : "Back to File"}
                        </Button>
                        <Button
                          type="button"
                          size="default"
                          disabled={isPending || !pasteText.trim()}
                          className="flex-1 sm:flex-initial gap-1.5 font-semibold cursor-pointer"
                          onClick={handlePasteSubmit}
                        >
                          {isPending ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>{isZh ? "正在生成链接..." : "Generating Link..."}</span>
                            </>
                          ) : (
                            <>
                              <span>{isZh ? "立即生成链接" : "Generate Link"}</span>
                              <ArrowUpRight className="w-4 h-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )
              ) : (
                <motion.div
                  key="upload-result"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  className="space-y-5 p-2 sm:p-4 text-left"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <motion.div
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={SPRING_SNAPPY}
                        className="w-8 h-8 rounded-lg border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0"
                      >
                        <Check className="w-4 h-4" />
                      </motion.div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-foreground truncate max-w-[240px] sm:max-w-md">
                            {uploadedResult.title}
                          </span>
                          {uploadedResult.visibility === "unlisted" ? (
                            <Badge variant="outline" className="text-xs px-2 py-0.5 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              <span>{isZh ? "仅凭链接" : "Link only"}</span>
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs px-2 py-0.5 border-border text-foreground bg-muted/50 flex items-center gap-1">
                              <Globe className="w-3 h-3" />
                              <span>{isZh ? "公开画廊" : "Public gallery"}</span>
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
                      onClick={() => {
                        setUploadedResult(null);
                        setErrorMsg(null);
                        setCopied(false);
                        setPasteText("");
                        setInputMode("file");
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isZh ? "继续上传" : "Upload Another"}</span>
                    </Button>
                  </div>

                  <div className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-muted/40 font-mono text-xs sm:text-sm text-foreground">
                    <LinkIcon className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="truncate flex-1 select-all">
                      {typeof window !== "undefined" ? window.location.origin : ""}{uploadedResult.url}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <Button size="lg" className="h-10 sm:flex-1 font-semibold cursor-pointer" onClick={handleCopyLink}>
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 mr-1.5" />
                          {isZh ? "已复制链接" : "Link copied"}
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-1.5" />
                          {isZh ? "复制分享链接" : "Copy shareable link"}
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      className="h-10 sm:flex-1"
                      render={
                        <a
                          href={uploadedResult.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => {
                            trackEvent("drop_html_open_runner", {
                              visibility: uploadedResult.visibility || "unlisted",
                            });
                          }}
                        />
                      }
                    >
                      {isZh ? "在线运行" : "Run Online"}
                      <ExternalLink className="w-4 h-4 ml-1.5" />
                    </Button>
                  </div>

                  {uploadedResult.isDirectClaimed ? (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground leading-relaxed">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{isZh ? "已直接保存至你的工作台。" : "Directly saved to your workspace."}</span>
                      <Link
                        href="/workspace"
                        className="text-foreground hover:underline font-medium ml-1 inline-flex items-center gap-0.5"
                      >
                        {isZh ? "前往工作台管理" : "Manage"}
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl border border-border/80 bg-muted/20 p-3.5">
                      <div className="space-y-1 text-xs text-muted-foreground leading-relaxed flex-1 min-w-[220px]">
                        <p>
                          {uploadedResult.visibility === "unlisted"
                            ? isZh
                              ? "仅凭链接访问，不会出现在公开画廊。"
                              : "Link-only access; not listed in the public showcase."
                            : isZh
                              ? "已在公共画廊上线展示。"
                              : "Live on the public showcase."}
                        </p>
                        <p>
                          {isZh
                            ? "管理凭据只保存在当前浏览器中。登录后，这个页面会永久保存到你的工作台。"
                            : "The management token is stored only in this browser. Sign in to save this page permanently to your workspace."}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs w-full sm:w-auto"
                        render={
                          <Link
                            href="/login?tab=signup"
                            onClick={() => {
                              trackEvent("drop_html_claim_cta", {
                                visibility: uploadedResult.visibility || "unlisted",
                              });
                            }}
                          />
                        }
                      >
                        {isZh ? "登录认领" : "Sign in to keep it"}
                      </Button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
