"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, Terminal, Globe, Cpu, ArrowRight, Mail, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { useLanguage } from "@/lib/i18n/context";

const ICONS = [Cpu, Shield, Globe, Terminal];

export default function AboutClient() {
  const { t } = useLanguage();
  const page = t.aboutPage;
  const [copied, setCopied] = useState(false);

  const contactEmail = "contact@pagepod.dev";

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(contactEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <PageContainer as="main" className="flex-1 py-10 sm:py-12">
      <PageHeader title={page.title} description={page.subtitle} className="pb-8" />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
        {page.pillars.map((pillar, idx) => {
          const Icon = ICONS[idx] || Cpu;
          return (
            <div key={idx} className="p-5 rounded-xl border border-border bg-card/60 space-y-2.5">
              <div className="p-2 rounded-lg bg-muted w-fit text-foreground">
                <Icon className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-semibold text-foreground">{pillar.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{pillar.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-xl border border-border bg-card/60 space-y-3">
          <h2 className="text-base font-semibold text-foreground">{page.communityTitle}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{page.communityDesc}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs font-mono"
              render={
                <a
                  href="https://github.com/QingYunA/html-manager"
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              {page.viewGitHub}
            </Button>
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              render={<Link href="/workspace/upload" />}
            >
              <span>{page.startDeploy}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-border bg-card/60 space-y-3">
          <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <span>{page.contactTitle}</span>
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{page.contactDesc}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyEmail}
              className="h-8 text-xs font-mono gap-1.5"
              title={page.copyEmail}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{contactEmail}</span>
            </Button>
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              render={<a href={`mailto:${contactEmail}`} />}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{page.contactButton}</span>
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
