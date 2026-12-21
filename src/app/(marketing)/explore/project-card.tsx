"use client";

import Link from "next/link";
import { Eye, ExternalLink, FileCode2, FolderArchive } from "lucide-react";
import type { PublicProjectCard } from "@/lib/public-project";
import { CATEGORY_ICONS, toCategoryId } from "@/lib/categories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { useLanguage } from "@/lib/i18n/context";
import HoverSandboxPreview from "@/components/hover-sandbox-preview";

export function ExploreProjectCard({ project }: { project: PublicProjectCard }) {
  const { t } = useLanguage();
  const categoryId = toCategoryId(project.category);
  const CategoryIcon = CATEGORY_ICONS[categoryId];
  const viewCount = project.viewCount || 0;

  return (
    <Card className="group relative flex flex-col overflow-hidden border-border bg-card/80 hover:border-neutral-400 dark:hover:border-neutral-600 transition-[border-color,box-shadow,transform] duration-200 ease-out">
      <div className="relative aspect-video w-full bg-neutral-950 border-b border-border/60 overflow-hidden">
        <HoverSandboxPreview
          slug={project.slug}
          title={project.title}
          category={project.category}
          fileSize={project.fileSize || 0}
          screenshotUrl={project.screenshotUrl}
          openRunnerText={t.gallery.openRunner}
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none z-20">
          <Badge variant="subtle" className="text-xs gap-1.5 backdrop-blur-md bg-black/60 border-neutral-800 text-neutral-200">
            <CategoryIcon className="w-3.5 h-3.5" />
            <span>{t.categories[categoryId]}</span>
          </Badge>
          <Badge variant="subtle" className="text-xs px-2 backdrop-blur-md bg-black/60 border-neutral-800 text-neutral-300 font-mono uppercase">
            {project.language || "zh"}
          </Badge>
        </div>
      </div>

      <CardHeader className="p-4 pb-2 space-y-1">
        <Link href={`/p/${project.slug}`}>
          <CardTitle className="text-base font-semibold hover:underline truncate">{project.title}</CardTitle>
        </Link>
        <div className="font-mono text-xs text-muted-foreground truncate">/p/{project.slug}</div>
        <CardDescription className="line-clamp-2 text-sm leading-relaxed pt-1">
          {project.description || ""}
        </CardDescription>
      </CardHeader>

      <CardFooter className="p-4 pt-2.5 mt-auto border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 font-mono"
            title={`${viewCount} ${t.gallery.views}`}
          >
            <Eye className="w-3.5 h-3.5" /> {viewCount}
          </span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1">
            {project.assetType === "single_html" ? (
              <>
                <FileCode2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" /> {t.gallery.singleHtml}
              </>
            ) : (
              <>
                <FolderArchive className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> {t.gallery.zipBundle}
              </>
            )}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-xs font-medium"
          render={<Link href={`/p/${project.slug}`} />}
        >
          {t.gallery.openDirect} <ExternalLink className="w-3.5 h-3.5 ml-1" />
        </Button>
      </CardFooter>
    </Card>
  );
}
