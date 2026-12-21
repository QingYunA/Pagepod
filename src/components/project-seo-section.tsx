"use client";

import Link from "next/link";
import {
  ChevronRight,
  ShieldCheck,
  Code2,
  ExternalLink,
  Sparkles,
  Command,
  HelpCircle,
  Play,
  Award,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/page-container";
import { useLanguage } from "@/lib/i18n/context";
import { toCategoryId } from "@/lib/categories";
import type { PublicProjectCard, PublicRunnerProject } from "@/lib/public-project";
import type { ProjectSeoProfile } from "@/data/projects-seo/types";

function GithubIcon({ className = "w-3 h-3" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

interface ProjectSeoSectionProps {
  profile: ProjectSeoProfile;
  project: Pick<PublicRunnerProject, "slug" | "title" | "category" | "viewCount">;
  relatedProjects?: PublicProjectCard[];
  rawUrl?: string;
}

export function ProjectSeoSection({
  profile,
  project,
  relatedProjects = [],
  rawUrl,
}: ProjectSeoSectionProps) {
  const { t, locale } = useLanguage();
  const labels = t.projectSeo;
  const resolvedRawUrl = rawUrl || `/raw/${project.slug}/`;
  const contentLang = profile.language === "zh" ? "zh-CN" : "en";
  const categoryName = t.categories[toCategoryId(project.category || "tools")];
  const headline =
    locale === "zh" && profile.headline.startsWith(`${project.title} - Free `)
      ? project.title
      : profile.headline;

  return (
    <div className="w-full border-t border-border bg-background">
      <PageContainer as="section" aria-label={labels.overview} className="space-y-12 py-12">
        <nav aria-label={labels.breadcrumb} className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">
            {labels.home}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <Link href="/explore" className="hover:text-foreground transition-colors">
            {labels.explore}
          </Link>
          {project.category && (
            <>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <Link
                href={`/explore/${project.category}`}
                className="hover:text-foreground transition-colors font-medium"
              >
                {categoryName}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-foreground font-medium truncate max-w-[220px]">
            {project.title}
          </span>
        </nav>

        <div className="space-y-4 pb-8 border-b border-border">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{categoryName}</Badge>
            {profile.license && <Badge variant="outline">{profile.license}</Badge>}
            <span className="text-xs text-muted-foreground ml-auto">
              {project.viewCount} {t.gallery.views}
            </span>
          </div>

          <h1
            lang={headline === profile.headline ? contentLang : undefined}
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground leading-tight"
          >
            {headline}
          </h1>

          <p lang={contentLang} className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-3xl">
            {profile.summary}
          </p>

          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{labels.sandboxLine}</span>
          </p>

          {profile.secondaryKeywords.length > 0 && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-medium">{labels.relatedSearches}</span>{" "}
              {profile.secondaryKeywords.join(" · ")}
            </p>
          )}
        </div>

        {profile.useCases.length > 0 && (
          <div lang={contentLang} className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
              <span lang={locale === "zh" ? "zh-CN" : "en"}>{labels.useCasesTitle}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {profile.useCases.map((uc, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-border bg-card/60 space-y-2 flex flex-col justify-start"
                >
                  <div className="font-medium text-foreground text-sm flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span>{uc.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {uc.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {profile.shortcuts && profile.shortcuts.length > 0 && (
          <div lang={contentLang} className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Command className="w-4 h-4 text-primary" aria-hidden="true" />
              <span lang={locale === "zh" ? "zh-CN" : "en"}>{labels.shortcutsTitle}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {profile.shortcuts.map((sc, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-border bg-card/40 flex items-center justify-between gap-3 text-xs"
                >
                  <kbd className="px-2 py-1 rounded bg-muted font-mono font-medium text-foreground border border-border/80 text-xs shrink-0">
                    {sc.key}
                  </kbd>
                  <span className="text-muted-foreground text-right truncate">
                    {sc.action}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {profile.faqs.length > 0 && (
          <div lang={contentLang} className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-primary" aria-hidden="true" />
              <span lang={locale === "zh" ? "zh-CN" : "en"}>{labels.faqTitle}</span>
            </h2>
            <div className="divide-y divide-border border border-border rounded-xl bg-card/40 overflow-hidden">
              {profile.faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group p-4 sm:p-5 transition-colors hover:bg-muted/30 open:bg-muted/20"
                >
                  <summary className="cursor-pointer list-none font-medium text-sm text-foreground flex items-center justify-between gap-4 select-none">
                    <span className="leading-snug">{faq.question}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground transition-transform duration-200 group-open:rotate-90 shrink-0" />
                  </summary>
                  <div className="pt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/40 mt-3">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}

        <div className="p-5 sm:p-6 rounded-xl border border-border bg-card/50 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
              <Award className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <span>{labels.provenanceTitle}</span>
            </div>
            {profile.license && (
              <Badge variant="outline">
                {profile.license} {labels.licenseSuffix}
              </Badge>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            {profile.author && (
              <div className="p-3 rounded-lg bg-muted/40 border border-border/60 flex flex-col gap-1">
                <span className="text-muted-foreground">{labels.authorLabel}</span>
                {profile.author.url ? (
                  <a
                    href={profile.author.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-foreground hover:underline inline-flex items-center gap-1 truncate"
                  >
                    <span>{profile.author.name}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="font-medium text-foreground truncate">
                    {profile.author.name}
                  </span>
                )}
              </div>
            )}

            {profile.upstreamUrl && (
              <div className="p-3 rounded-lg bg-muted/40 border border-border/60 flex flex-col gap-1">
                <span className="text-muted-foreground">{labels.upstreamLabel}</span>
                <a
                  href={profile.upstreamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground hover:underline inline-flex items-center gap-1 truncate"
                >
                  {profile.upstreamUrl.includes("github.com") ? (
                    <GithubIcon className="w-3 h-3 shrink-0" />
                  ) : (
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {profile.upstreamUrl.includes("github.com") ? labels.githubRepo : labels.officialSource}
                  </span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            )}

            <div className="p-3 rounded-lg bg-muted/40 border border-border/60 flex flex-col gap-1">
              <span className="text-muted-foreground">{labels.sourceLabel}</span>
              <a
                href={resolvedRawUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:underline inline-flex items-center gap-1 truncate"
              >
                <Code2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{labels.rawHtml}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          <p className="pt-2 text-xs text-muted-foreground border-t border-border/50">
            {labels.provenanceNote}
          </p>
        </div>

        {relatedProjects.length > 0 && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
                <span>{labels.relatedTitle}</span>
              </h2>
              <Link
                href={project.category ? `/explore/${project.category}` : "/explore"}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 font-medium"
              >
                <span>{labels.viewAllIn.replace("{category}", categoryName)}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/p/${rel.slug}`}
                  className="group p-4 rounded-xl border border-border bg-card hover:border-foreground/30 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <Badge variant="outline" className="mb-2">
                      {t.categories[toCategoryId(rel.category || "others")]}
                    </Badge>
                    <h3 className="text-sm font-semibold text-foreground line-clamp-1 mb-1">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {rel.description || t.runner.relatedFallbackDesc}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-mono truncate max-w-[110px]">/p/{rel.slug}</span>
                    <span className="flex items-center gap-1 font-medium shrink-0 group-hover:text-foreground">
                      <Play className="w-3 h-3" aria-hidden="true" />
                      {t.runner.run}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </PageContainer>
    </div>
  );
}
