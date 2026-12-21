"use client";

import Link from "next/link";
import { Calendar, Check, Edit3, Eye, Inbox, Layers, Loader2, Pin, Share2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import StaticProjectPoster from "@/components/static-project-poster";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import ReviewStatusBadge from "./review-status-badge";
import VisibilitySelect from "./visibility-select";
import type { ProjectViewProps } from "./workspace-types";

export default function ProjectGrid({ items, selectedIds, categoryMap, handlers }: ProjectViewProps) {
  const { t, locale } = useLanguage();
  const dateLocale = locale === "zh" ? "zh-CN" : "en-US";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.length === 0 ? (
        <div className="col-span-full py-16 text-center text-sm text-muted-foreground space-y-2">
          <Inbox className="w-8 h-8 mx-auto" aria-hidden="true" />
          <p className="font-medium text-foreground">{t.workspace.emptyFolderProjects}</p>
          <p>{t.workspace.emptyFolderAdjust}</p>
        </div>
      ) : (
        items.map((item) => {
          const cat = categoryMap[item.category] || categoryMap["tools"];
          const CategoryIcon = cat?.icon || Layers;
          const isSelected = selectedIds.includes(item.id);
          const isDeleting = handlers.deletingId === item.id;

          return (
            <Card
              key={item.id}
              className={cn(
                "group relative flex flex-col overflow-hidden border-border bg-card/80 hover:border-neutral-500 transition-all duration-200 shadow-xs",
                isSelected && "border-foreground ring-1 ring-foreground/20",
                isDeleting && "opacity-40 scale-[0.98] pointer-events-none"
              )}
            >
              <div className="relative aspect-video w-full bg-neutral-950 border-b border-border overflow-hidden">
                <StaticProjectPoster
                  slug={item.slug}
                  title={item.title}
                  category={item.category}
                  screenshotUrl={item.screenshotUrl}
                  icon={CategoryIcon}
                  className="w-full h-full rounded-none border-0"
                />

                <div className="absolute top-2.5 left-2.5 z-30">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => handlers.onToggleSelect(item.id)}
                    aria-label={t.workspace.selectItem.replace("{title}", item.title)}
                    className="h-4 w-4 bg-black/60 border-neutral-400 data-checked:bg-foreground"
                  />
                </div>

                <div className="absolute top-2.5 left-9 flex items-center gap-1.5 pointer-events-none z-20">
                  <Badge variant="subtle" className="text-xs px-2 py-0.5 gap-1 backdrop-blur-md bg-black/70 border-neutral-800 text-neutral-200">
                    <CategoryIcon className="w-3.5 h-3.5" />
                    <span>{cat?.label || item.category}</span>
                  </Badge>
                  <Badge variant="subtle" className="text-xs px-2 py-0.5 backdrop-blur-md bg-black/70 border-neutral-800 text-neutral-300 font-mono uppercase">
                    {item.language || "zh"}
                  </Badge>
                  {item.isPinned && (
                    <Badge variant="outline" className="text-xs px-2 py-0.5 gap-1 backdrop-blur-md bg-black/75 border-neutral-400 text-neutral-100 font-medium">
                      <Pin className="w-3 h-3 fill-current" />
                      <span>{t.workspace.workspacePinned}</span>
                    </Badge>
                  )}
                  <ReviewStatusBadge status={item.reviewStatus} t={t} isOverlay />
                </div>

                <button
                  type="button"
                  onClick={() => handlers.onShare(item.slug)}
                  title={t.workspace.copyRunnerLink}
                  aria-label={t.workspace.copyRunnerLink}
                  className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-md bg-black/70 hover:bg-black/90 text-neutral-300 hover:text-white border border-neutral-800 backdrop-blur-md transition-colors cursor-pointer z-20"
                >
                  {handlers.copiedSlug === item.slug ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                </button>
              </div>

              <CardHeader className="p-4 pb-2 space-y-1">
                <Link href={`/p/${item.slug}`} target="_blank" className="hover:underline">
                  <CardTitle className="text-base font-semibold truncate text-foreground leading-snug">
                    {item.title}
                  </CardTitle>
                </Link>
                <div className="font-mono text-xs text-muted-foreground truncate">/p/{item.slug}</div>
                {item.description ? (
                  <CardDescription className="line-clamp-2 text-sm leading-relaxed pt-0.5 text-muted-foreground">
                    {item.description}
                  </CardDescription>
                ) : (
                  <p className="text-xs text-muted-foreground italic pt-0.5">{t.workspace.noDescription}</p>
                )}
              </CardHeader>

              <CardContent className="p-4 pt-0 pb-3 space-y-2.5 flex-1 flex flex-col justify-end">
                <div className="flex items-center justify-between text-xs text-muted-foreground font-mono pt-2 border-t border-border">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{item.viewCount || 0} {t.workspace.viewCountUnit}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{new Date(item.createdAt).toLocaleDateString(dateLocale)}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                  <VisibilitySelect
                    value={item.visibility}
                    onChange={(visibility) => handlers.onUpdateVisibility(item.id, visibility)}
                  />

                  <div className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={!handlers.isProjectOwner(item) || handlers.isPending}
                      onClick={() => handlers.onTogglePin(item.id, item.isPinned)}
                      className={cn(item.isPinned ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground")}
                      aria-pressed={item.isPinned}
                      aria-label={item.isPinned ? t.workspace.unpinWorkspaceTitle : t.workspace.pinWorkspaceTitle}
                      title={item.isPinned ? t.workspace.unpinWorkspaceTitle : t.workspace.pinWorkspaceTitle}
                    >
                      <Pin className={cn("w-4 h-4", item.isPinned && "fill-current")} />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-foreground"
                      title={t.workspace.editCodeOnline}
                      aria-label={t.workspace.editCodeOnline}
                      render={<Link href={`/workspace/projects/${item.id}/edit`} />}
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handlers.onRequestDelete(item)}
                      disabled={isDeleting || handlers.isPending}
                      className="text-muted-foreground hover:text-destructive"
                      title={t.workspace.deleteTitle}
                      aria-label={t.workspace.deleteTitle}
                    >
                      {isDeleting ? <Loader2 className="w-4 h-4 animate-spin text-destructive" /> : <Trash2 className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
