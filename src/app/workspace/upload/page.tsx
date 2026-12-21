"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, FileCode2, FolderArchive, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { PublicRiskDialog } from "@/components/public-risk-dialog";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLanguage } from "@/lib/i18n/context";
import { FileDrop } from "./file-drop";
import { MetadataForm } from "./metadata-form";
import { PasteEditor } from "./paste-editor";
import { UploadResult } from "./upload-result";
import { useUploadForm, type UploadMode } from "./use-upload-form";

export default function WorkspaceUploadPage() {
  const { t } = useLanguage();
  const form = useUploadForm();
  const { meta } = form;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await form.submit();
  };

  return (
    <PageContainer as="main" size="narrow" className="min-h-screen py-8 antialiased">
      <PageHeader
        title={t.upload.pageTitle}
        description={t.upload.pageSubtitle}
        breadcrumb={
          <Link
            href="/workspace"
            prefetch={true}
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.upload.backToProjects}
          </Link>
        }
        actions={
          <>
            <LanguageToggle />
            <ThemeToggle />
          </>
        }
      />

      {form.successSlug ? (
        <UploadResult
          slug={form.successSlug}
          title={meta.title}
          category={meta.category}
          isPrivate={meta.visibility === "private"}
          onContinue={form.resetForNext}
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Tabs value={form.mode} onValueChange={(value) => form.setMode(value as UploadMode)}>
            <TabsList aria-label={t.upload.tabsLabel} className="grid grid-cols-2 w-full h-10 text-foreground/70">
              <TabsTrigger value="file" className="gap-2 text-sm font-medium">
                <FolderArchive className="w-4 h-4" />
                <span>{t.upload.tabFile}</span>
              </TabsTrigger>
              <TabsTrigger value="paste" className="gap-2 text-sm font-medium">
                <FileCode2 className="w-4 h-4" />
                <span>{t.upload.tabPaste}</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="file" className="mt-3">
              <Card>
                <CardContent className="p-4">
                  <FileDrop file={form.file} onFile={form.processFile} onClear={() => form.setFile(null)} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="paste" className="mt-3">
              <Card>
                <CardContent className="p-4">
                  <PasteEditor value={form.pasteContent} onChange={form.handlePasteChange} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <MetadataForm
            meta={meta}
            onChange={form.updateMeta}
            onVisibilityChange={form.changeVisibility}
            folders={form.folders}
            detectedLangHint={form.detectedLangHint}
            titlePlaceholder={form.file ? form.file.name.replace(/\.[^/.]+$/, "") : t.upload.titlePlaceholder}
            isAdmin={form.isAdmin}
            isPro={form.isPro}
          />

          {form.errorMessage && (
            <div
              role="alert"
              className="p-3 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{form.errorMessage}</span>
            </div>
          )}

          <Button type="submit" disabled={form.isPending} className="w-full h-10 text-sm font-medium gap-2">
            {form.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.upload.submitting}</span>
              </>
            ) : (
              t.upload.submitButton
            )}
          </Button>
        </form>
      )}

      <PublicRiskDialog
        open={form.showRiskDialog}
        onOpenChange={form.setShowRiskDialog}
        matches={form.detectedRisks}
        onConfirmPublic={form.confirmPublic}
        onSwitchToPrivate={form.switchToPrivate}
      />
    </PageContainer>
  );
}
