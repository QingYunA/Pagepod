"use client";

import Link from "next/link";
import { ExternalLink, Globe, Inbox, Layers, Loader2, Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import StaticProjectPoster from "@/components/static-project-poster";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import ProjectRowActions from "./project-row-actions";
import ReviewStatusBadge from "./review-status-badge";
import VisibilitySelect from "./visibility-select";
import type { ProjectViewProps } from "./workspace-types";

interface ProjectTableProps extends ProjectViewProps {
  allSelected: boolean;
  onToggleSelectAll: () => void;
}

const HEAD_CELL = "py-2.5 px-3 whitespace-nowrap font-medium";

export default function ProjectTable({
  items,
  isAdmin,
  selectedIds,
  categoryMap,
  handlers,
  allSelected,
  onToggleSelectAll,
}: ProjectTableProps) {
  const { t, locale } = useLanguage();
  const dateLocale = locale === "zh" ? "zh-CN" : "en-US";

  return (
    <div className="hidden xl:block overflow-x-auto border border-border rounded-lg">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground bg-muted/20">
            <th scope="col" className="py-2.5 px-3 w-10">
              <Checkbox
                checked={allSelected}
                onCheckedChange={onToggleSelectAll}
                aria-label={t.workspace.selectAll}
                className="h-4 w-4"
              />
            </th>
            <th scope="col" className={cn(HEAD_CELL, "px-2 text-center")}>
              {t.workspace.tableHeaderPin}
            </th>
            {isAdmin && (
              <th scope="col" className={cn(HEAD_CELL, "px-2 text-center")}>
                {t.workspace.tableHeaderGlobal}
              </th>
            )}
            <th scope="col" className={HEAD_CELL}>{t.workspace.tableHeaderPreview}</th>
            <th scope="col" className={cn(HEAD_CELL, "w-full")}>{t.workspace.tableHeaderProject}</th>
            <th scope="col" className={HEAD_CELL}>{t.workspace.tableHeaderCategoryLang}</th>
            <th scope="col" className={HEAD_CELL}>{t.workspace.tableHeaderViews}</th>
            <th scope="col" className={HEAD_CELL}>{t.workspace.tableHeaderVisibility}</th>
            <th scope="col" className={cn(HEAD_CELL, "hidden min-[1440px]:table-cell")}>
              {t.workspace.tableHeaderCreatedAt}
            </th>
            <th scope="col" className={cn(HEAD_CELL, "text-right")}>{t.workspace.tableHeaderActions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border text-xs">
          {items.length === 0 ? (
            <tr>
              <td colSpan={isAdmin ? 10 : 9} className="py-16 text-center text-muted-foreground space-y-1">
                <Inbox className="w-6 h-6 mx-auto mb-1" aria-hidden="true" />
                <p>{t.workspace.noProjectsFound}</p>
                <p className="text-xs text-muted-foreground">{t.workspace.emptyFilterHint}</p>
              </td>
            </tr>
          ) : (
            items.map((item) => {
              const cat = categoryMap[item.category] || categoryMap["tools"];
              const CategoryIcon = cat?.icon || Layers;
              const isSelected = selectedIds.includes(item.id);
              const isOwner = handlers.isProjectOwner(item);
              const pin = handlers.pendingPinAction;
              const isPinPending = pin?.id === item.id && pin.type === "workspace";
              const isGlobalPinPending = pin?.id === item.id && pin.type === "global";

              return (
                <tr
                  key={item.id}
                  className={cn(
                    "hover:bg-muted/30 transition-all duration-200",
                    isSelected && "bg-muted/40",
                    handlers.deletingId === item.id && "opacity-40 scale-[0.98] pointer-events-none"
                  )}
                >
                  <td className="py-2.5 px-3">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => handlers.onToggleSelect(item.id)}
                      aria-label={t.workspace.selectItem.replace("{title}", item.title)}
                      className="h-4 w-4"
                    />
                  </td>

                  <td className="py-2.5 px-2 text-center">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={!isOwner || handlers.isPending || isPinPending}
                      onClick={() => handlers.onTogglePin(item.id, item.isPinned)}
                      className={cn(
                        !isOwner
                          ? "opacity-30 cursor-not-allowed text-muted-foreground"
                          : item.isPinned
                          ? "text-foreground bg-muted hover:bg-muted/80"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      aria-pressed={item.isPinned}
                      aria-label={
                        !isOwner
                          ? t.workspace.onlyOwnerCanPinWorkspace
                          : item.isPinned
                          ? t.workspace.unpinWorkspaceTitle
                          : t.workspace.pinWorkspaceTitle
                      }
                      title={
                        !isOwner
                          ? t.workspace.onlyOwnerCanPinWorkspace
                          : item.isPinned
                          ? t.workspace.unpinWorkspaceTitle
                          : t.workspace.pinWorkspaceTitle
                      }
                    >
                      {isPinPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Pin className={cn("w-3.5 h-3.5", item.isPinned && "fill-current")} />
                      )}
                    </Button>
                  </td>

                  {isAdmin && (
                    <td className="py-2.5 px-2 text-center">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={handlers.isPending || isGlobalPinPending}
                        onClick={() => handlers.onToggleGlobalPin(item.id, item.isGlobalPinned ?? false)}
                        className={cn(
                          item.isGlobalPinned
                            ? "text-foreground bg-foreground/15 border border-foreground/30 hover:bg-foreground/20"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                        aria-pressed={item.isGlobalPinned ?? false}
                        aria-label={item.isGlobalPinned ? t.workspace.unpinGlobalTitle : t.workspace.pinGlobalTitle}
                        title={item.isGlobalPinned ? t.workspace.unpinGlobalTitle : t.workspace.pinGlobalTitle}
                      >
                        {isGlobalPinPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Globe className={cn("w-3.5 h-3.5", item.isGlobalPinned && "fill-current")} />
                        )}
                      </Button>
                    </td>
                  )}

                  <td className="py-2.5 px-3">
                    <StaticProjectPoster
                      slug={item.slug}
                      title={item.title}
                      category={item.category}
                      screenshotUrl={item.screenshotUrl}
                      icon={CategoryIcon}
                    />
                  </td>

                  <td className="py-2.5 px-3 w-full max-w-0">
                    <div className="min-w-40">
                      <div className="text-sm font-medium text-foreground flex items-center gap-1.5 min-w-0">
                        <Link href={`/p/${item.slug}`} target="_blank" className="hover:underline truncate">
                          {item.title}
                        </Link>
                        <ReviewStatusBadge status={item.reviewStatus} t={t} />
                      </div>
                      <div className="text-xs font-mono text-muted-foreground flex items-center gap-1 mt-0.5 min-w-0">
                        <span className="truncate">/p/{item.slug}</span>
                        <Link
                          href={`/p/${item.slug}`}
                          target="_blank"
                          className="hover:text-foreground shrink-0"
                          aria-hidden="true"
                          tabIndex={-1}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                      {item.description && (
                        <div className="text-xs text-muted-foreground truncate mt-0.5">{item.description}</div>
                      )}
                    </div>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="text-xs px-2 py-0.5 gap-1 font-normal whitespace-nowrap">
                        <CategoryIcon className="w-3 h-3 opacity-70" />
                        <span>{cat?.label || item.category}</span>
                      </Badge>
                      <Badge variant="subtle" className="text-xs px-2 py-0.5 font-mono uppercase text-muted-foreground">
                        {item.language || "zh"}
                      </Badge>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 font-mono text-muted-foreground text-xs whitespace-nowrap">
                    {item.viewCount || 0}
                  </td>

                  <td className="py-2 px-3">
                    <VisibilitySelect
                      value={item.visibility}
                      onChange={(visibility) => handlers.onUpdateVisibility(item.id, visibility)}
                    />
                  </td>

                  <td className="hidden min-[1440px]:table-cell py-2.5 px-3 text-muted-foreground text-xs font-mono whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleDateString(dateLocale)}
                  </td>

                  <td className="py-2 px-3">
                    <ProjectRowActions item={item} handlers={handlers} />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
