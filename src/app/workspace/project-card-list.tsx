"use client";

import Link from "next/link";
import { Eye, Globe, Inbox, Layers, Loader2, Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import StaticProjectPoster from "@/components/static-project-poster";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import ProjectRowActions from "./project-row-actions";
import ReviewStatusBadge from "./review-status-badge";
import VisibilitySelect from "./visibility-select";
import type { ProjectViewProps } from "./workspace-types";

interface ProjectCardListProps extends ProjectViewProps {
  allSelected: boolean;
  onToggleSelectAll: () => void;
}

export default function ProjectCardList({
  items,
  isAdmin,
  selectedIds,
  categoryMap,
  handlers,
  allSelected,
  onToggleSelectAll,
}: ProjectCardListProps) {
  const { t, locale } = useLanguage();
  const dateLocale = locale === "zh" ? "zh-CN" : "en-US";

  if (items.length === 0) {
    return (
      <div className="xl:hidden border border-border rounded-lg py-12 text-center text-sm text-muted-foreground space-y-1">
        <Inbox className="w-6 h-6 mx-auto mb-1" aria-hidden="true" />
        <p>{t.workspace.noProjectsFound}</p>
        <p className="text-xs">{t.workspace.emptyFilterHint}</p>
      </div>
    );
  }

  return (
    <div className="xl:hidden border border-border rounded-lg overflow-hidden">
      <label className="flex items-center gap-3 px-3 py-2.5 border-b border-border bg-muted/20 text-xs text-muted-foreground cursor-pointer">
        <Checkbox
          checked={allSelected}
          onCheckedChange={onToggleSelectAll}
          aria-label={t.workspace.selectAll}
          className="h-4 w-4"
        />
        <span>{t.workspace.selectAll}</span>
      </label>

      <ul className="divide-y divide-border">
        {items.map((item) => {
          const cat = categoryMap[item.category] || categoryMap["tools"];
          const CategoryIcon = cat?.icon || Layers;
          const isSelected = selectedIds.includes(item.id);
          const isOwner = handlers.isProjectOwner(item);
          const pin = handlers.pendingPinAction;
          const isPinPending = pin?.id === item.id && pin.type === "workspace";
          const isGlobalPinPending = pin?.id === item.id && pin.type === "global";

          return (
            <li
              key={item.id}
              className={cn(
                "flex gap-3 p-3 transition-all duration-200",
                isSelected && "bg-muted/40",
                handlers.deletingId === item.id && "opacity-40 scale-[0.98] pointer-events-none"
              )}
            >
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => handlers.onToggleSelect(item.id)}
                aria-label={t.workspace.selectItem.replace("{title}", item.title)}
                className="mt-1 h-4 w-4"
              />

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start gap-3">
                  <StaticProjectPoster
                    slug={item.slug}
                    title={item.title}
                    category={item.category}
                    screenshotUrl={item.screenshotUrl}
                    icon={CategoryIcon}
                    className="hidden sm:flex"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Link
                        href={`/p/${item.slug}`}
                        target="_blank"
                        className="text-sm font-medium text-foreground hover:underline truncate"
                      >
                        {item.title}
                      </Link>
                      <ReviewStatusBadge status={item.reviewStatus} t={t} />
                    </div>
                    <div className="text-xs font-mono text-muted-foreground truncate mt-0.5">
                      /p/{item.slug}
                    </div>
                    <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-muted-foreground mt-1">
                      <span className="inline-flex items-center gap-1">
                        <CategoryIcon className="w-3 h-3" aria-hidden="true" />
                        {cat?.label || item.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono" title={t.workspace.tableHeaderViews}>
                        <Eye className="w-3 h-3" aria-hidden="true" />
                        {item.viewCount || 0}
                      </span>
                      <span className="font-mono">
                        {new Date(item.createdAt).toLocaleDateString(dateLocale)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1">
                    <VisibilitySelect
                      value={item.visibility}
                      onChange={(visibility) => handlers.onUpdateVisibility(item.id, visibility)}
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={!isOwner || handlers.isPending || isPinPending}
                      onClick={() => handlers.onTogglePin(item.id, item.isPinned)}
                      className={cn(
                        item.isPinned ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"
                      )}
                      aria-pressed={item.isPinned}
                      aria-label={item.isPinned ? t.workspace.unpinWorkspaceTitle : t.workspace.pinWorkspaceTitle}
                      title={
                        !isOwner
                          ? t.workspace.onlyOwnerCanPinWorkspace
                          : item.isPinned
                          ? t.workspace.unpinWorkspaceTitle
                          : t.workspace.pinWorkspaceTitle
                      }
                    >
                      {isPinPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Pin className={cn("w-4 h-4", item.isPinned && "fill-current")} />
                      )}
                    </Button>
                    {isAdmin && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={handlers.isPending || isGlobalPinPending}
                        onClick={() => handlers.onToggleGlobalPin(item.id, item.isGlobalPinned ?? false)}
                        className={cn(
                          item.isGlobalPinned ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"
                        )}
                        aria-pressed={item.isGlobalPinned ?? false}
                        aria-label={item.isGlobalPinned ? t.workspace.unpinGlobalTitle : t.workspace.pinGlobalTitle}
                        title={item.isGlobalPinned ? t.workspace.unpinGlobalTitle : t.workspace.pinGlobalTitle}
                      >
                        {isGlobalPinPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Globe className={cn("w-4 h-4", item.isGlobalPinned && "fill-current")} />
                        )}
                      </Button>
                    )}
                  </div>
                  <ProjectRowActions item={item} handlers={handlers} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
