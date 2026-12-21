"use client";

import Link from "next/link";
import { Compass, Sparkles, ArrowRight, ArrowUpRight } from "lucide-react";
import type { PublicProjectCard } from "@/lib/public-project";
import { CATEGORY_IDS, CATEGORY_ICONS } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { useLanguage } from "@/lib/i18n/context";
import { ExploreProjectCard } from "./project-card";
import { LanguageFilter, useLanguageFilter } from "./language-filter";

interface ExploreClientProps {
  projects: PublicProjectCard[];
}

const POPULAR_TAGS = [
  { label: "Claude Artifacts", query: "claude" },
  { label: "ChatGPT Canvas", query: "canvas" },
  { label: "v0.dev", query: "v0" },
  { label: "Tailwind CSS", query: "tailwind" },
  { label: "React / Vue CDN", query: "react" },
  { label: "Three.js / WebGL", query: "3d" },
];

export default function ExploreClient({ projects }: ExploreClientProps) {
  const { t } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useLanguageFilter();

  const categoryCards = CATEGORY_IDS.map((id) => ({
    id,
    label: t.categories[id],
    desc: t.explore.categoryDesc[id],
    icon: CATEGORY_ICONS[id],
    count: projects.filter((p) => p.category === id).length,
  }));

  const filteredProjects = projects.filter(
    (p) => selectedLanguage === "all" || (p.language || "zh") === selectedLanguage
  );

  return (
    <PageContainer className="py-10 sm:py-12">
      <PageHeader title={t.explore.title} description={t.explore.desc} className="pb-8" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {categoryCards.map((cat) => {
          const Icon = cat.icon;
          const hasProjects = cat.count > 0;
          return (
            <Link
              key={cat.id}
              href={`/explore/${cat.id}`}
              className="group p-5 rounded-xl border border-border bg-card/60 hover:border-foreground/30 hover:bg-card transition-colors flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-lg bg-muted text-foreground group-hover:bg-foreground group-hover:text-background transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                {hasProjects ? (
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary" className="text-xs font-mono px-2.5 py-0.5">
                      {cat.count} {t.explore.itemsCount}
                    </Badge>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">{t.explore.emptyCategory}</span>
                )}
              </div>
              <h3 className="text-base font-semibold text-foreground mb-1">{cat.label}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{cat.desc}</p>
            </Link>
          );
        })}
      </div>

      <div className="p-5 rounded-xl border border-border bg-muted/20 mb-12">
        <span className="text-sm font-semibold text-foreground flex items-center gap-1.5 mb-3">
          <Sparkles className="w-4 h-4" />
          <span>{t.explore.popularTags}</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {POPULAR_TAGS.map((tag) => (
            <Link
              key={tag.query}
              href={`/?q=${encodeURIComponent(tag.query)}`}
              className="inline-flex items-center h-8 px-3 rounded-md border border-border bg-background hover:bg-muted text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              #{tag.label}
            </Link>
          ))}
        </div>
      </div>

      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-lg font-semibold text-foreground">
            {t.explore.curatedWorks}
            <span className="ml-2 text-sm font-mono font-normal text-muted-foreground">
              ({filteredProjects.length})
            </span>
          </h2>
          <LanguageFilter value={selectedLanguage} onChange={setSelectedLanguage} />
        </div>

        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-xl">
            <Compass className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-4">{t.explore.noPublicProjects}</p>
            <Button size="sm" className="h-9 text-sm" render={<Link href="/workspace/upload" />}>
              {t.explore.publishFirst}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((project) => (
              <ExploreProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}

        <div className="mt-12 p-6 rounded-xl border border-border bg-card/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">{t.explore.galleryCtaTitle}</h3>
            <p className="text-sm text-muted-foreground mt-1">{t.explore.galleryCtaDesc}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 h-9 text-sm"
            render={<Link href="/" className="gap-1.5" />}
          >
            <span>{t.explore.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </section>
    </PageContainer>
  );
}
