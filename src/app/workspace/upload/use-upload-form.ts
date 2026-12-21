"use client";

import { useEffect, useState, useTransition } from "react";
import { handleUploadAction } from "@/app/actions/upload";
import { getUserFoldersAction } from "@/app/actions/manage";
import type { Folder } from "@/db/schema";
import { scanHtmlForSensitiveData, type SensitiveRiskMatch } from "@/lib/scanner/sensitive-scanner";
import { sandboxPool } from "@/lib/sandbox-pool";
import { detectHtmlLanguage } from "@/lib/parser/language-detector";
import { useLanguage } from "@/lib/i18n/context";

export type UploadMode = "file" | "paste";
export type UploadVisibility = "public" | "private";

export type UploadMetadata = {
  title: string;
  slug: string;
  description: string;
  category: string;
  language: string;
  folderId: string | null;
  tags: string[];
  visibility: UploadVisibility;
  isPinned: boolean;
  isGlobalPinned: boolean;
  isWhiteLabel: boolean;
  customSubdomain: string;
};

const INITIAL_METADATA: UploadMetadata = {
  title: "",
  slug: "",
  description: "",
  category: "tools",
  language: "auto",
  folderId: null,
  tags: [],
  visibility: "public",
  isPinned: false,
  isGlobalPinned: false,
  isWhiteLabel: false,
  customSubdomain: "",
};

function slugFromTitle(title: string) {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-");
}

function slugFromFileName(baseName: string) {
  return baseName.toLowerCase().replace(/[^\w-]/g, "-");
}

export function useUploadForm() {
  const { t } = useLanguage();
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<UploadMode>("file");
  const [file, setFile] = useState<File | null>(null);
  const [pasteContent, setPasteContent] = useState("");
  const [meta, setMeta] = useState<UploadMetadata>(INITIAL_METADATA);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [detectedLangHint, setDetectedLangHint] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [showRiskDialog, setShowRiskDialog] = useState(false);
  const [detectedRisks, setDetectedRisks] = useState<SensitiveRiskMatch[]>([]);
  const [bypassedRiskCheck, setBypassedRiskCheck] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successSlug, setSuccessSlug] = useState<string | null>(null);

  const updateMeta = (patch: Partial<UploadMetadata>) => {
    setMeta((prev) => ({ ...prev, ...patch }));
  };

  useEffect(() => {
    fetch("/api/user/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          if (data.user.role === "admin" || data.user.id === "selfhost-admin") {
            setIsAdmin(true);
          }
          if (data.user.planTier === "pro" || data.user.role === "admin" || data.user.id === "selfhost-admin") {
            setIsPro(true);
          }
        }
      })
      .catch(() => {});

    const folderId = new URLSearchParams(window.location.search).get("folderId");
    if (folderId) {
      setMeta((prev) => ({ ...prev, folderId }));
    }

    getUserFoldersAction()
      .then((data) => {
        if (Array.isArray(data)) setFolders(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (successSlug) {
      sandboxPool.activate(successSlug);
    }
  }, [successSlug]);

  const tryExtractFromHtml = (html: string) => {
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descMatch =
      html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
      html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);

    const patch: Partial<UploadMetadata> = {};
    const extractedTitle = titleMatch?.[1]?.trim();
    if (extractedTitle) {
      patch.title = extractedTitle;
      const autoSlug = slugFromTitle(extractedTitle).slice(0, 30);
      if (autoSlug) patch.slug = autoSlug;
    }
    if (descMatch?.[1]) {
      patch.description = descMatch[1].trim();
    }
    updateMeta(patch);
    setDetectedLangHint(detectHtmlLanguage(html));
  };

  const processFile = async (selected: File) => {
    setFile(selected);
    setErrorMessage("");

    const lowerName = selected.name.toLowerCase();
    const fillFromName = () => {
      const baseName = selected.name.replace(/\.[^/.]+$/, "");
      setMeta((prev) => ({
        ...prev,
        title: prev.title || baseName,
        slug: prev.slug || slugFromFileName(baseName),
      }));
    };

    if (lowerName.endsWith(".html") || lowerName.endsWith(".htm")) {
      try {
        tryExtractFromHtml(await selected.text());
      } catch {
        fillFromName();
      }
    } else {
      fillFromName();
    }
  };

  const handlePasteChange = (value: string) => {
    setPasteContent(value);
    if (value.includes("<html") || value.includes("<title")) {
      tryExtractFromHtml(value);
    }
  };

  const buildFormData = (
    finalTitle: string,
    finalSlug: string,
    visibility: UploadVisibility,
    target: "action" | "api"
  ) => {
    const formData = new FormData();
    if (target === "action") {
      formData.append("uploadType", mode);
    }
    if (target === "api") {
      if (mode === "file" && file) {
        formData.append("file", file);
      } else {
        formData.append("html", pasteContent);
      }
    }
    formData.append("title", finalTitle);
    formData.append("slug", finalSlug);
    formData.append("description", meta.description);
    formData.append("category", meta.category);
    if (meta.language !== "auto") {
      formData.append("language", meta.language);
    }
    if (meta.folderId) {
      formData.append("folderId", meta.folderId);
    }
    formData.append("tags", meta.tags.join(","));
    formData.append("visibility", visibility);
    formData.append("isPinned", String(meta.isPinned));
    if (isAdmin) {
      formData.append("isGlobalPinned", String(meta.isGlobalPinned));
    }
    formData.append("isWhiteLabel", String(meta.isWhiteLabel));
    if (meta.customSubdomain) {
      formData.append("customSubdomain", meta.customSubdomain.trim().toLowerCase());
    }
    if (target === "action") {
      if (mode === "file" && file) {
        formData.append("file", file);
      } else {
        formData.append("htmlContent", pasteContent);
      }
    }
    return formData;
  };

  const performActualSubmit = async (overrideVisibility?: UploadVisibility) => {
    const targetVisibility = overrideVisibility || meta.visibility;
    setErrorMessage("");

    let finalTitle = meta.title.trim();
    let finalSlug = meta.slug.trim();

    if (mode === "file") {
      if (!file) {
        setErrorMessage(t.upload.errors.selectFile);
        return;
      }
      if (!finalTitle) {
        finalTitle = file.name.replace(/\.[^/.]+$/, "");
      }
    } else {
      if (!pasteContent.trim()) {
        setErrorMessage(t.upload.errors.emptyPaste);
        return;
      }
      if (!finalTitle) {
        finalTitle = t.upload.errors.untitledFallback;
      }
    }

    if (!finalSlug) {
      finalSlug = slugFromTitle(finalTitle) || "project";
    }

    startTransition(async () => {
      try {
        const formData = buildFormData(finalTitle, finalSlug, targetVisibility, "action");
        try {
          const res = await handleUploadAction(null, formData);
          if (res.error) {
            setErrorMessage(res.error);
          } else if (res.success && res.slug) {
            setSuccessSlug(res.slug);
          }
        } catch (serverActionErr: unknown) {
          console.error("handleUploadAction call error:", serverActionErr);
          try {
            const apiRes = await fetch("/api/upload", {
              method: "POST",
              body: buildFormData(finalTitle, finalSlug, targetVisibility, "api"),
            });
            const apiData = await apiRes.json();
            if (apiRes.ok && apiData.success && apiData.slug) {
              setSuccessSlug(apiData.slug);
              return;
            }
            setErrorMessage(apiData.error || (serverActionErr as Error)?.message || t.upload.errors.publishFailed);
          } catch {
            setErrorMessage((serverActionErr as Error)?.message || t.upload.errors.networkFailed);
          }
        }
      } catch (err: unknown) {
        setErrorMessage((err as Error)?.message || t.upload.errors.unexpectedFailed);
      }
    });
  };

  const submit = async () => {
    setErrorMessage("");

    if (meta.visibility === "public" && !bypassedRiskCheck) {
      let codeToScan = pasteContent;
      if (mode === "file" && file && (file.name.endsWith(".html") || file.name.endsWith(".htm"))) {
        try {
          codeToScan = await file.text();
        } catch {
          codeToScan = "";
        }
      }

      const scanResult = scanHtmlForSensitiveData(codeToScan);
      if (scanResult.matches.length > 0) {
        setDetectedRisks(scanResult.matches);
        setShowRiskDialog(true);
        return;
      }
    }

    await performActualSubmit();
  };

  const confirmPublic = () => {
    setShowRiskDialog(false);
    setBypassedRiskCheck(true);
    performActualSubmit("public");
  };

  const switchToPrivate = () => {
    setShowRiskDialog(false);
    updateMeta({ visibility: "private" });
    performActualSubmit("private");
  };

  const changeVisibility = (visibility: UploadVisibility) => {
    updateMeta({ visibility });
    setBypassedRiskCheck(false);
  };

  const resetForNext = () => {
    setSuccessSlug(null);
    setFile(null);
    setPasteContent("");
    updateMeta({ title: "", slug: "", description: "", tags: [] });
    setBypassedRiskCheck(false);
  };

  return {
    isPending,
    mode,
    setMode,
    file,
    setFile,
    pasteContent,
    meta,
    updateMeta,
    folders,
    detectedLangHint,
    isAdmin,
    isPro,
    showRiskDialog,
    setShowRiskDialog,
    detectedRisks,
    errorMessage,
    successSlug,
    processFile,
    handlePasteChange,
    submit,
    confirmPublic,
    switchToPrivate,
    changeVisibility,
    resetForNext,
  };
}
