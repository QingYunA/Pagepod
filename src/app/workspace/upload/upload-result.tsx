"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Check, Copy, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import HoverSandboxPreview from "@/components/hover-sandbox-preview";
import { useLanguage } from "@/lib/i18n/context";

type UploadResultProps = {
  slug: string;
  title: string;
  category: string;
  isPrivate: boolean;
  onContinue: () => void;
};

export function UploadResult({ slug, title, category, isPrivate, onContinue }: UploadResultProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`${window.location.origin}/p/${slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="border-border p-8 text-center space-y-4">
      <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center text-foreground">
        <CheckCircle2 className="w-7 h-7" />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-foreground">{t.upload.successTitle}</h2>
        <p className="text-sm text-muted-foreground">
          {t.upload.successRouteNotice}
          <code className="mx-1 px-2 py-0.5 rounded bg-muted text-foreground font-mono text-xs">/p/{slug}</code>
        </p>
      </div>

      <div className="relative aspect-video w-full max-w-md mx-auto rounded-lg border border-border overflow-hidden shadow-sm">
        <HoverSandboxPreview
          slug={slug}
          title={title || slug}
          category={category}
          openRunnerText={t.upload.openRunner}
        />
      </div>

      <div className="flex items-center justify-center gap-2">
        <Button variant="outline" className="h-9 text-sm gap-1.5" onClick={handleCopy}>
          {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? t.upload.copiedLink : t.upload.copyLink}</span>
        </Button>
      </div>

      {isPrivate && (
        <div className="p-4 rounded-xl bg-muted/60 border border-border text-left space-y-1.5 max-w-md mx-auto">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {t.upload.privateNoticeTitle}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{t.upload.privateNoticeDesc}</p>
        </div>
      )}

      <div className="pt-2 flex items-center justify-center gap-2.5">
        <Button className="h-9 text-sm" render={<Link href={`/p/${slug}`} />}>
          {t.upload.viewInRunner}
        </Button>
        <Button variant="outline" className="h-9 text-sm" onClick={onContinue}>
          {t.upload.continueUploadNext}
        </Button>
      </div>
    </Card>
  );
}
