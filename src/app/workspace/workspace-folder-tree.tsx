"use client";

import { useId, useMemo, useRef, useState } from "react";
import type { Folder, Project } from "@/db/schema";
import {
  Folder as FolderIcon,
  FolderOpen,
  FolderPlus,
  Inbox,
  Layers,
  Pin,
  ChevronRight,
  ChevronDown,
  MoreVertical,
  Edit2,
  Trash2,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/lib/i18n/context";
import { cn, buildFolderHierarchy, type FolderTreeNode } from "@/lib/utils";
import { CreateFolderDialog, DeleteFolderDialog, RenameFolderDialog } from "./folder-dialogs";

export type WorkspaceScope =
  | { type: "all" }
  | { type: "uncategorized" }
  | { type: "pinned" }
  | { type: "folder"; folderId: string };

interface WorkspaceFolderTreeProps {
  folders: Folder[];
  projects: Project[];
  activeScope: WorkspaceScope;
  onSelectScope: (scope: WorkspaceScope) => void;
  onCreateFolder: (name: string, parentId?: string | null) => Promise<void>;
  onRenameFolder: (folderId: string, name: string) => Promise<void>;
  onDeleteFolder: (folderId: string) => Promise<void>;
  isPending?: boolean;
}

type TreeNode = FolderTreeNode<Folder>;

const ROW_BASE =
  "w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-sm transition-colors text-left cursor-pointer";
const ROW_ACTIVE = "bg-secondary text-secondary-foreground font-medium";
const ROW_IDLE = "text-muted-foreground hover:bg-muted/40 hover:text-foreground";

export default function WorkspaceFolderTree({
  folders,
  projects,
  activeScope,
  onSelectScope,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  isPending = false,
}: WorkspaceFolderTreeProps) {
  const { t } = useLanguage();
  const panelId = useId();
  const allProjectsRef = useRef<HTMLButtonElement>(null);
  const [focusAllOnClose, setFocusAllOnClose] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createParentId, setCreateParentId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState("");

  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Folder | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Folder | null>(null);

  const [expandedFolderIds, setExpandedFolderIds] = useState<Set<string>>(() => new Set<string>());

  const toggleExpand = (folderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedFolderIds((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  const selectScope = (scope: WorkspaceScope) => {
    onSelectScope(scope);
    setMobileOpen(false);
  };

  const totalCount = projects.length;
  const uncategorizedCount = projects.filter((p) => !p.folderId).length;
  const pinnedCount = projects.filter((p) => p.isPinned).length;

  const folderCountMap = useMemo(() => {
    const map = new Map<string, number>();
    projects.forEach((p) => {
      if (p.folderId) {
        map.set(p.folderId, (map.get(p.folderId) || 0) + 1);
      }
    });
    return map;
  }, [projects]);

  const tree = useMemo(() => buildFolderHierarchy(folders), [folders]);

  const activeSummary = (() => {
    if (activeScope.type === "uncategorized") {
      return { label: t.workspace.uncategorized, count: uncategorizedCount };
    }
    if (activeScope.type === "pinned") {
      return { label: t.workspace.pinnedFilter, count: pinnedCount };
    }
    if (activeScope.type === "folder") {
      const folder = folders.find((f) => f.id === activeScope.folderId);
      return { label: folder?.name ?? t.workspace.folders, count: folderCountMap.get(activeScope.folderId) || 0 };
    }
    return { label: t.workspace.allProjects, count: totalCount };
  })();

  const handleOpenCreate = (parentId: string | null = null) => {
    setCreateParentId(parentId);
    setNewFolderName("");
    setCreateDialogOpen(true);
  };

  const handleConfirmCreate = async () => {
    if (!newFolderName.trim()) return;
    await onCreateFolder(newFolderName.trim(), createParentId);
    if (createParentId) {
      setExpandedFolderIds((prev) => new Set(prev).add(createParentId));
    }
    setCreateDialogOpen(false);
  };

  const handleOpenRename = (folder: Folder) => {
    setRenameTarget(folder);
    setRenameValue(folder.name);
    setRenameDialogOpen(true);
  };

  const handleConfirmRename = async () => {
    if (!renameTarget || !renameValue.trim()) return;
    await onRenameFolder(renameTarget.id, renameValue.trim());
    setRenameDialogOpen(false);
  };

  const handleOpenDelete = (folder: Folder) => {
    setFocusAllOnClose(false);
    setDeleteTarget(folder);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setFocusAllOnClose(true);
    await onDeleteFolder(deleteTarget.id);
    if (activeScope.type === "folder" && activeScope.folderId === deleteTarget.id) {
      onSelectScope({ type: "all" });
    }
    setDeleteDialogOpen(false);
  };

  const renderTreeNode = (node: TreeNode) => {
    const isSelected = activeScope.type === "folder" && activeScope.folderId === node.folder.id;
    const hasChildren = node.children.length > 0;
    const isExpanded = expandedFolderIds.has(node.folder.id);
    const count = folderCountMap.get(node.folder.id) || 0;

    return (
      <div key={node.folder.id} className="space-y-0.5">
        <div
          style={{ paddingLeft: `${node.depth * 14 + 4}px` }}
          className={cn(
            "group relative flex items-center justify-between pr-1 rounded-md text-sm select-none transition-colors",
            isSelected ? ROW_ACTIVE : ROW_IDLE
          )}
        >
          <div className="flex items-center gap-1 min-w-0 flex-1">
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => toggleExpand(node.folder.id, e)}
                className="relative z-10 w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                title={isExpanded ? t.workspace.collapse : t.workspace.expand}
                aria-label={isExpanded ? t.workspace.collapse : t.workspace.expand}
                aria-expanded={isExpanded}
              >
                {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <div className="w-6 h-6 shrink-0" />
            )}

            <button
              type="button"
              onClick={() => selectScope({ type: "folder", folderId: node.folder.id })}
              aria-current={isSelected ? "true" : undefined}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-1.5 text-left outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-1 focus-visible:after:ring-ring"
            >
              {isSelected ? (
                <FolderOpen className="w-3.5 h-3.5 text-foreground shrink-0" />
              ) : (
                <FolderIcon className="w-3.5 h-3.5 opacity-70 shrink-0" />
              )}
              <span className="truncate">{node.folder.name}</span>
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span
              className={cn(
                "text-xs px-2 py-0.5 rounded-full font-mono transition-opacity",
                isSelected ? "bg-background text-foreground font-semibold" : "text-muted-foreground group-hover:text-foreground"
              )}
            >
              {count}
            </span>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="relative z-10 flex h-6 w-6 items-center justify-center md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 data-open:opacity-100 hover:bg-muted rounded-sm text-muted-foreground hover:text-foreground cursor-pointer transition-opacity"
                    title={t.workspace.folders}
                    aria-label={t.workspace.folders}
                  />
                }
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onSelect={() => handleOpenCreate(node.folder.id)} className="gap-2 cursor-pointer">
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>{t.workspace.newSubFolder}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleOpenRename(node.folder)} className="gap-2 cursor-pointer">
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{t.workspace.renameFolder}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleOpenDelete(node.folder)}
                  className="gap-2 cursor-pointer text-destructive data-highlighted:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.workspace.deleteFolder}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-0.5">{node.children.map((child) => renderTreeNode(child))}</div>
        )}
      </div>
    );
  };

  const systemViews = [
    { scope: { type: "all" } as WorkspaceScope, label: t.workspace.allProjects, count: totalCount, icon: Layers, ref: allProjectsRef },
    { scope: { type: "uncategorized" } as WorkspaceScope, label: t.workspace.uncategorized, count: uncategorizedCount, icon: Inbox },
    { scope: { type: "pinned" } as WorkspaceScope, label: t.workspace.pinnedFilter, count: pinnedCount, icon: Pin },
  ];

  return (
    <aside className="w-full md:w-60 lg:w-64 shrink-0">
      <Button
        variant="outline"
        className="md:hidden w-full justify-between"
        onClick={() => setMobileOpen((open) => !open)}
        aria-expanded={mobileOpen}
        aria-controls={panelId}
      >
        <span className="flex items-center gap-2 min-w-0">
          <FolderIcon className="w-4 h-4 shrink-0" />
          <span className="truncate">{activeSummary.label}</span>
          <span className="text-xs font-mono text-muted-foreground">{activeSummary.count}</span>
        </span>
        <ChevronDown className={cn("w-4 h-4 shrink-0 transition-transform", mobileOpen && "rotate-180")} />
      </Button>

      <div
        id={panelId}
        className={cn("flex-col space-y-4 mt-3 md:mt-0 md:flex", mobileOpen ? "flex" : "hidden")}
      >
        <div className="space-y-1">
          {systemViews.map((view) => {
            const Icon = view.icon;
            const isActive = activeScope.type === view.scope.type;
            return (
              <button
                key={view.scope.type}
                ref={view.ref}
                type="button"
                onClick={() => selectScope(view.scope)}
                aria-current={isActive ? "true" : undefined}
                className={cn(ROW_BASE, isActive ? ROW_ACTIVE : ROW_IDLE)}
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  <span>{view.label}</span>
                </div>
                <span className="text-xs font-mono">{view.count}</span>
              </button>
            );
          })}
        </div>

        <div className="h-px bg-border mx-1" />

        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-muted-foreground">{t.workspace.folders}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => handleOpenCreate(null)}
              className="text-muted-foreground hover:text-foreground"
              title={t.workspace.newFolder}
              aria-label={t.workspace.newFolder}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {folders.length === 0 ? (
            <div className="py-4 px-2 text-center text-xs text-muted-foreground border border-dashed border-border rounded-md">
              <p>{t.workspace.noFoldersYet}</p>
              <Button
                variant="link"
                size="sm"
                onClick={() => handleOpenCreate(null)}
                className="h-auto p-0 text-xs text-foreground mt-1 cursor-pointer gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>{t.workspace.newFolder}</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-0.5">{tree.map((node) => renderTreeNode(node))}</div>
          )}
        </div>
      </div>

      <CreateFolderDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        value={newFolderName}
        onValueChange={setNewFolderName}
        onConfirm={handleConfirmCreate}
        isPending={isPending}
        isSubFolder={Boolean(createParentId)}
      />

      <RenameFolderDialog
        open={renameDialogOpen}
        onOpenChange={setRenameDialogOpen}
        value={renameValue}
        onValueChange={setRenameValue}
        onConfirm={handleConfirmRename}
        isPending={isPending}
      />

      <DeleteFolderDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        isPending={isPending}
        finalFocus={focusAllOnClose ? () => allProjectsRef.current : undefined}
      />
    </aside>
  );
}
