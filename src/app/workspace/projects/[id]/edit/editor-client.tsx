"use client";

import { useState, useTransition } from "react";
import { AlertCircle } from "lucide-react";
import type { Project, Folder } from "@/db/schema";
import { useLanguage } from "@/lib/i18n/context";
import { updateProjectFullAction } from "@/app/actions/edit";
import { EditorHeader, type EditorTab } from "./editor-header";
import { EditorCodeView } from "./editor-code-view";
import { EditorMetadataForm, type EditorMetadata } from "./editor-metadata-form";

interface EditorClientProps {
  project: Project;
  initialCode: string;
  isAdmin?: boolean;
  folders?: Folder[];
}

export default function ProjectEditorClient({ project, initialCode, isAdmin = false, folders = [] }: EditorClientProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<EditorTab>("code");
  const [code, setCode] = useState(initialCode);
  const [meta, setMeta] = useState<EditorMetadata>({
    title: project.title,
    description: project.description || "",
    category: project.category,
    folderId: project.folderId ?? null,
    language: (project.language as EditorMetadata["language"]) || "zh",
    tags: (project.tags as string[]) || [],
    visibility:
      project.visibility === "private" || (project.visibility as string) === "unlisted" ? "private" : "public",
    isPinned: project.isPinned,
    isGlobalPinned: Boolean(project.isGlobalPinned),
    isWhiteLabel: Boolean(project.isWhiteLabel),
    customSubdomain: project.customSubdomain || "",
  });

  const [previewKey, setPreviewKey] = useState(0);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [capturingScreenshot, setCapturingScreenshot] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const updateMeta = (patch: Partial<EditorMetadata>) => {
    setMeta((prev) => ({ ...prev, ...patch }));
  };

  const refreshPreview = () => {
    setPreviewLoading(true);
    setPreviewKey((k) => k + 1);
  };

  const handleManualScreenshot = async () => {
    if (capturingScreenshot) return;
    setCapturingScreenshot(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/projects/${project.id}/screenshot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "capture" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || t.editor.screenshotFailed);
      } else {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch {
      setErrorMsg(t.editor.networkScreenshotFailed);
    } finally {
      setCapturingScreenshot(false);
    }
  };

  const handleSave = () => {
    setErrorMsg("");
    setSavedSuccess(false);

    startTransition(async () => {
      try {
        await updateProjectFullAction(project.id, {
          title: meta.title,
          description: meta.description,
          category: meta.category,
          language: meta.language,
          folderId: meta.folderId,
          tags: meta.tags,
          visibility: meta.visibility,
          isPinned: meta.isPinned,
          isGlobalPinned: isAdmin ? meta.isGlobalPinned : undefined,
          isWhiteLabel: meta.isWhiteLabel,
          customSubdomain: meta.customSubdomain ? meta.customSubdomain.trim().toLowerCase() : null,
          htmlCode: project.assetType === "single_html" ? code : undefined,
        });
        setSavedSuccess(true);
        refreshPreview();
        setTimeout(() => setSavedSuccess(false), 3000);
      } catch (err: unknown) {
        setErrorMsg((err as Error)?.message || t.editor.saveFailed);
      }
    });
  };

  return (
    <div className="h-dvh flex flex-col bg-background text-foreground overflow-hidden antialiased">
      <EditorHeader
        title={meta.title}
        slug={project.slug}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isSaving={isPending}
        savedSuccess={savedSuccess}
        capturingScreenshot={capturingScreenshot}
        onSave={handleSave}
        onScreenshot={handleManualScreenshot}
      />

      {errorMsg && (
        <div
          role="alert"
          className="bg-destructive/10 border-b border-destructive/20 px-4 py-2 text-destructive text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4" /> {errorMsg}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === "code" ? (
          <EditorCodeView
            slug={project.slug}
            entryPath={project.entryPath}
            isSingleHtml={project.assetType === "single_html"}
            code={code}
            onCodeChange={setCode}
            previewKey={previewKey}
            previewLoading={previewLoading}
            onPreviewLoad={() => setPreviewLoading(false)}
            onRefreshPreview={refreshPreview}
            onGoToMetadata={() => setActiveTab("settings")}
          />
        ) : (
          <EditorMetadataForm
            meta={meta}
            onChange={updateMeta}
            folders={folders}
            slug={project.slug}
            isAdmin={isAdmin}
          />
        )}
      </div>
    </div>
  );
}
