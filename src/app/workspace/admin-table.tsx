"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Project, Folder } from "@/db/schema";
import { GUEST_CLAIMED_EVENT } from "@/lib/storage/guest-claim";
import { useLanguage } from "@/lib/i18n/context";
import WorkspaceFolderTree, { type WorkspaceScope } from "./workspace-folder-tree";
import BatchActionBar from "./batch-action-bar";
import MoveFolderDialog from "./move-folder-dialog";
import WorkspaceToolbar, { type Breadcrumb, type ViewMode } from "./workspace-toolbar";
import ProjectTable from "./project-table";
import ProjectCardList from "./project-card-list";
import ProjectGrid from "./project-grid";
import { BatchDeleteDialog, SingleDeleteDialog } from "./delete-dialogs";
import { WorkspaceToast, useWorkspaceToast } from "./workspace-toast";
import { useProjectFilters } from "./use-project-filters";
import { useWorkspaceMutations } from "./use-workspace-mutations";
import { CATEGORY_ICONS, type CategoryMeta, type ProjectRowHandlers } from "./workspace-types";

interface AdminTableProps {
  initialProjects: Project[];
  initialFolders?: Folder[];
  isAdmin?: boolean;
  currentUserId?: string | null;
}

const VIEW_MODE_STORAGE_KEY = "pagepod_admin_view_mode";
const CATEGORY_IDS = [
  "all",
  "tools",
  "ai",
  "games",
  "creative",
  "visualization",
  "prototypes",
  "animations",
  "others",
] as const;

export default function AdminTable({
  initialProjects,
  initialFolders = [],
  isAdmin = false,
  currentUserId,
}: AdminTableProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const { toast, showToast } = useWorkspaceToast();
  const [projects, setProjects] = useState(initialProjects);
  const [folders, setFolders] = useState<Folder[]>(initialFolders);
  const [activeScope, setActiveScope] = useState<WorkspaceScope>({ type: "all" });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
        if (saved === "grid" || saved === "table") return saved;
      } catch {
        // localStorage can be unavailable (private mode); fall through to the default view
      }
    }
    return "table";
  });

  useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

  useEffect(() => {
    setFolders(initialFolders);
  }, [initialFolders]);

  useEffect(() => {
    const handleClaimed = () => router.refresh();
    window.addEventListener(GUEST_CLAIMED_EVENT, handleClaimed);
    return () => window.removeEventListener(GUEST_CLAIMED_EVENT, handleClaimed);
  }, [router]);

  const mutations = useWorkspaceMutations({
    projects,
    setProjects,
    setFolders,
    selectedIds,
    setSelectedIds,
    showToast,
  });

  const { search, setSearch, languageFilter, setLanguageFilter, sortBy, setSortBy, filtered } =
    useProjectFilters(projects, activeScope);

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // see initializer: persistence is best-effort
    }
  };

  const categoryMap = useMemo(() => {
    const entries: CategoryMeta[] = CATEGORY_IDS.map((id) => ({
      id,
      label: t.categories[id],
      icon: CATEGORY_ICONS[id],
    }));
    return Object.fromEntries(entries.map((c) => [c.id, c]));
  }, [t]);

  const breadcrumbs = useMemo<Breadcrumb[]>(() => {
    const root: Breadcrumb = { label: t.workspace.allProjects, scope: { type: "all" } };
    if (activeScope.type === "uncategorized") {
      return [root, { label: t.workspace.uncategorized, scope: { type: "uncategorized" } }];
    }
    if (activeScope.type === "pinned") {
      return [root, { label: t.workspace.pinnedFilter, scope: { type: "pinned" } }];
    }
    if (activeScope.type === "folder") {
      const chain: Breadcrumb[] = [];
      let currentId: string | null = activeScope.folderId;
      while (currentId) {
        const folder = folders.find((item) => item.id === currentId);
        if (!folder) break;
        chain.unshift({ label: folder.name, scope: { type: "folder", folderId: folder.id } });
        currentId = folder.parentId;
      }
      return [root, ...chain];
    }
    return [root];
  }, [activeScope, folders, t]);

  const selectScope = (scope: WorkspaceScope) => {
    setActiveScope(scope);
    setSelectedIds([]);
  };

  const allSelected = filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : filtered.map((p) => p.id));
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const isProjectOwner = (p: Project) => {
    if (!currentUserId || currentUserId === "selfhost-admin") return true;
    if (!p.userId) return isAdmin;
    return p.userId === currentUserId;
  };

  const handlers: ProjectRowHandlers = {
    isProjectOwner,
    isPending: mutations.isPending,
    deletingId: mutations.deletingId,
    capturingId: mutations.capturingId,
    copiedSlug: mutations.copiedSlug,
    pendingPinAction: mutations.pendingPinAction,
    onToggleSelect: toggleSelect,
    onTogglePin: mutations.togglePin,
    onToggleGlobalPin: mutations.toggleGlobalPin,
    onUpdateVisibility: mutations.updateVisibility,
    onShare: mutations.share,
    onRegenerateScreenshot: mutations.regenerateScreenshot,
    onRequestDelete: mutations.requestDelete,
  };

  const viewProps = { items: filtered, isAdmin, selectedIds, categoryMap, handlers };
  const folderUploadHref =
    activeScope.type === "folder"
      ? `/workspace/upload?folderId=${encodeURIComponent(activeScope.folderId)}`
      : null;

  return (
    <div className="space-y-6">
      <WorkspaceToast toast={toast} />

      <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-start">
        <WorkspaceFolderTree
          folders={folders}
          projects={projects}
          activeScope={activeScope}
          onSelectScope={selectScope}
          onCreateFolder={mutations.createFolder}
          onRenameFolder={mutations.renameFolder}
          onDeleteFolder={mutations.deleteFolder}
          isPending={mutations.isPending}
        />

        <div className="flex-1 min-w-0 w-full space-y-4">
          <WorkspaceToolbar
            breadcrumbs={breadcrumbs}
            itemCount={filtered.length}
            onSelectScope={selectScope}
            folderUploadHref={folderUploadHref}
            search={search}
            onSearchChange={setSearch}
            languageFilter={languageFilter}
            onLanguageFilterChange={setLanguageFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
          />

          {viewMode === "table" ? (
            <>
              <ProjectTable {...viewProps} allSelected={allSelected} onToggleSelectAll={toggleSelectAll} />
              <ProjectCardList {...viewProps} allSelected={allSelected} onToggleSelectAll={toggleSelectAll} />
            </>
          ) : (
            <ProjectGrid {...viewProps} />
          )}
        </div>
      </div>

      <BatchActionBar
        selectedCount={selectedIds.length}
        onMoveClick={() => setMoveDialogOpen(true)}
        onVisibilityChange={mutations.batchVisibility}
        onDeleteClick={() => mutations.setBatchDeleteOpen(true)}
        onClearSelection={() => setSelectedIds([])}
        isPending={mutations.isPending}
      />

      <MoveFolderDialog
        open={moveDialogOpen}
        onOpenChange={setMoveDialogOpen}
        folders={folders}
        selectedCount={selectedIds.length}
        onConfirm={mutations.batchMove}
        isPending={mutations.isPending}
      />

      <BatchDeleteDialog
        open={mutations.batchDeleteOpen}
        onOpenChange={mutations.setBatchDeleteOpen}
        count={selectedIds.length}
        isPending={mutations.isPending}
        onConfirm={mutations.batchDelete}
      />

      <SingleDeleteDialog
        open={Boolean(mutations.deleteTarget)}
        onOpenChange={(open) => !open && mutations.setDeleteTarget(null)}
        error={mutations.deleteError}
        isPending={mutations.isPending}
        onConfirm={() => mutations.deleteTarget && mutations.deleteProject(mutations.deleteTarget.id)}
      />
    </div>
  );
}
