"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/db/schema";
import type { WorkspaceScope } from "./workspace-folder-tree";

export type SortBy = "newest" | "views" | "alpha";

export function useProjectFilters(projects: Project[], activeScope: WorkspaceScope) {
  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortBy>("newest");

  const scopedProjects = useMemo(
    () =>
      projects.filter((p) => {
        if (activeScope.type === "uncategorized") return !p.folderId;
        if (activeScope.type === "pinned") return p.isPinned;
        if (activeScope.type === "folder") return p.folderId === activeScope.folderId;
        return true;
      }),
    [projects, activeScope]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = scopedProjects.filter((p) => {
      if (languageFilter !== "all" && (p.language || "zh") !== languageFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (Array.isArray(p.tags) && p.tags.some((tag) => tag.toLowerCase().includes(q)))
      );
    });

    const pinnedList = list.filter((p) => p.isPinned);
    const unpinnedList = list.filter((p) => !p.isPinned);

    const sortFn = (a: Project, b: Project) => {
      if (sortBy === "views") return (b.viewCount || 0) - (a.viewCount || 0);
      if (sortBy === "alpha") return a.title.localeCompare(b.title);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    };

    const pinTime = (p: Project) =>
      p.pinnedAt ? new Date(p.pinnedAt).getTime() : new Date(p.createdAt).getTime();

    return [
      ...pinnedList.sort((a, b) => pinTime(b) - pinTime(a)),
      ...unpinnedList.sort(sortFn),
    ];
  }, [scopedProjects, languageFilter, search, sortBy]);

  return {
    search,
    setSearch,
    languageFilter,
    setLanguageFilter,
    sortBy,
    setSortBy,
    filtered,
  };
}
