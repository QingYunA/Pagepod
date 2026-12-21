"use client";

import Link from "next/link";
import { ChevronRight, LayoutGrid, List, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import type { WorkspaceScope } from "./workspace-folder-tree";
import type { SortBy } from "./use-project-filters";

export type ViewMode = "grid" | "table";

export type Breadcrumb = { label: string; scope: WorkspaceScope };

interface WorkspaceToolbarProps {
  breadcrumbs: Breadcrumb[];
  itemCount: number;
  onSelectScope: (scope: WorkspaceScope) => void;
  folderUploadHref: string | null;
  search: string;
  onSearchChange: (value: string) => void;
  languageFilter: string;
  onLanguageFilterChange: (value: string) => void;
  sortBy: SortBy;
  onSortByChange: (value: SortBy) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export default function WorkspaceToolbar({
  breadcrumbs,
  itemCount,
  onSelectScope,
  folderUploadHref,
  search,
  onSearchChange,
  languageFilter,
  onLanguageFilterChange,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
}: WorkspaceToolbarProps) {
  const { t } = useLanguage();

  const languageOptions = [
    { value: "all", label: t.gallery.languageAll },
    { value: "zh", label: t.gallery.languageZh },
    { value: "en", label: t.gallery.languageEn },
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <nav
          aria-label={t.workspace.allProjects}
          className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap"
        >
          {breadcrumbs.map((b, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <div key={idx} className="flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className="w-3 h-3" aria-hidden="true" />}
                <button
                  type="button"
                  onClick={() => onSelectScope(b.scope)}
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    "transition-colors cursor-pointer hover:text-foreground",
                    isLast ? "font-semibold text-foreground" : "text-muted-foreground"
                  )}
                >
                  {b.label}
                </button>
              </div>
            );
          })}
          <span className="text-xs font-mono text-muted-foreground ml-1.5">
            ({itemCount} {t.workspace.itemUnit})
          </span>
        </nav>

        {folderUploadHref && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 shrink-0 self-start sm:self-auto"
            render={<Link href={folderUploadHref} />}
          >
            <Plus className="w-4 h-4" />
            <span>{t.workspace.uploadToThisFolder}</span>
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search
            className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.workspace.searchPlaceholder}
            aria-label={t.workspace.searchPlaceholder}
            className="pl-8 h-8 text-sm"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div
            role="group"
            aria-label={t.gallery.languageAll}
            className="inline-flex items-center rounded-md border border-border bg-muted/20 p-px"
          >
            {languageOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onLanguageFilterChange(option.value)}
                aria-pressed={languageFilter === option.value}
                className={cn(
                  "h-7 px-2.5 rounded-sm text-xs font-medium transition-colors cursor-pointer",
                  languageFilter === option.value
                    ? "bg-foreground text-background font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <Select
            aria-label={t.gallery.sortBy}
            value={sortBy}
            onValueChange={(value) => onSortByChange(value as SortBy)}
            options={[
              { value: "newest", label: t.gallery.sortNewest },
              { value: "views", label: t.gallery.sortViews },
              { value: "alpha", label: t.gallery.sortAlpha },
            ]}
            className="h-8 w-auto min-w-28 px-2.5 text-xs"
          />

          <div className="flex items-center border border-border rounded-md p-px bg-muted/20">
            <Button
              variant={viewMode === "table" ? "secondary" : "ghost"}
              size="icon-sm"
              className="h-7 w-7 rounded-sm"
              onClick={() => onViewModeChange("table")}
              aria-pressed={viewMode === "table"}
              aria-label={t.workspace.compactTableView}
              title={t.workspace.compactTableView}
            >
              <List className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon-sm"
              className="h-7 w-7 rounded-sm"
              onClick={() => onViewModeChange("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label={t.workspace.cardGridView}
              title={t.workspace.cardGridView}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
