"use client";

import { useState, useMemo } from "react";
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
  Loader2,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n/context";
import { cn, buildFolderHierarchy, type FolderTreeNode } from "@/lib/utils";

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

  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createParentId, setCreateParentId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState("");

  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Folder | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Folder | null>(null);

  // Folders expanded state
  const [expandedFolderIds, setExpandedFolderIds] = useState<Set<string>>(() => {
    return new Set<string>();
  });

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

  // Pre-calculate project counts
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

  // Construct hierarchical folder tree using shared utility
  const tree = useMemo(() => buildFolderHierarchy(folders), [folders]);

  // Create folder handler
  const handleOpenCreate = (parentId: string | null = null, e?: React.MouseEvent) => {
    e?.stopPropagation();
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

  // Rename folder handler
  const handleOpenRename = (folder: Folder, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setRenameTarget(folder);
    setRenameValue(folder.name);
    setRenameDialogOpen(true);
  };

  const handleConfirmRename = async () => {
    if (!renameTarget || !renameValue.trim()) return;
    await onRenameFolder(renameTarget.id, renameValue.trim());
    setRenameDialogOpen(false);
  };

  // Delete folder handler
  const handleOpenDelete = (folder: Folder, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDeleteTarget(folder);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await onDeleteFolder(deleteTarget.id);
    if (activeScope.type === "folder" && activeScope.folderId === deleteTarget.id) {
      onSelectScope({ type: "all" });
    }
    setDeleteDialogOpen(false);
  };

  // Recursive Tree Node Renderer
  const renderTreeNode = (node: TreeNode) => {
    const isSelected = activeScope.type === "folder" && activeScope.folderId === node.folder.id;
    const hasChildren = node.children.length > 0;
    const isExpanded = expandedFolderIds.has(node.folder.id);
    const count = folderCountMap.get(node.folder.id) || 0;

    return (
      <div key={node.folder.id} className="space-y-0.5">
        <div
          style={{ paddingLeft: `${node.depth * 14 + 8}px` }}
          className={cn(
            "group relative flex items-center justify-between pr-2 rounded-md text-xs select-none transition-colors",
            isSelected
              ? "bg-secondary text-secondary-foreground font-medium"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          )}
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {/* Expand / Collapse toggle chevron */}
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => toggleExpand(node.folder.id, e)}
                className="relative z-10 w-4 h-4 flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                title={isExpanded ? t.workspace.collapse : t.workspace.expand}
              >
                {isExpanded ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
              </button>
            ) : (
              <div className="w-4 h-4 shrink-0" />
            )}

            <button
              type="button"
              onClick={() => onSelectScope({ type: "folder", folderId: node.folder.id })}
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
            {/* Project count pill */}
            <span
              className={cn(
                "text-xs px-2 py-0.5 rounded-full font-mono transition-opacity",
                isSelected
                  ? "bg-background text-foreground font-semibold"
                  : "text-muted-foreground/80 group-hover:text-foreground"
              )}
            >
              {count}
            </span>

            {/* Folder options dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="relative z-10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-open:opacity-100 hover:bg-muted p-1 rounded-sm text-muted-foreground hover:text-foreground cursor-pointer transition-opacity"
                    title={t.workspace.folders}
                    aria-label={t.workspace.folders}
                  />
                }
              >
                <MoreVertical className="w-3 h-3" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36 text-xs">
                <DropdownMenuItem
                  onSelect={() => handleOpenCreate(node.folder.id)}
                  className="gap-2 cursor-pointer text-xs"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>{t.workspace.newSubFolder}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleOpenRename(node.folder)}
                  className="gap-2 cursor-pointer text-xs"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{t.workspace.renameFolder}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleOpenDelete(node.folder)}
                  className="gap-2 cursor-pointer text-xs text-destructive data-highlighted:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.workspace.deleteFolder}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Render nested children if expanded */}
        {hasChildren && isExpanded && (
          <div className="space-y-0.5">
            {node.children.map((child) => renderTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="w-full md:w-60 lg:w-64 shrink-0 flex flex-col space-y-4">
      {/* System Virtual Views */}
      <div className="space-y-1">
        <div className="text-xs font-semibold text-muted-foreground px-2 pb-1 uppercase tracking-wider">
          {t.workspace.allProjects}
        </div>

        {/* All Projects */}
        <button
          type="button"
          onClick={() => onSelectScope({ type: "all" })}
          className={cn(
            "w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs sm:text-sm transition-colors text-left cursor-pointer",
            activeScope.type === "all"
              ? "bg-secondary text-secondary-foreground font-medium"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          )}
        >
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 opacity-80" />
            <span>{t.workspace.allProjects}</span>
          </div>
          <span className="text-xs font-mono opacity-80">{totalCount}</span>
        </button>

        {/* Uncategorized Projects */}
        <button
          type="button"
          onClick={() => onSelectScope({ type: "uncategorized" })}
          className={cn(
            "w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs sm:text-sm transition-colors text-left cursor-pointer",
            activeScope.type === "uncategorized"
              ? "bg-secondary text-secondary-foreground font-medium"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          )}
        >
          <div className="flex items-center gap-2">
            <Inbox className="w-4 h-4 opacity-80" />
            <span>{t.workspace.uncategorized}</span>
          </div>
          <span className="text-xs font-mono opacity-80">{uncategorizedCount}</span>
        </button>

        {/* Pinned Projects */}
        <button
          type="button"
          onClick={() => onSelectScope({ type: "pinned" })}
          className={cn(
            "w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs sm:text-sm transition-colors text-left cursor-pointer",
            activeScope.type === "pinned"
              ? "bg-secondary text-secondary-foreground font-medium"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          )}
        >
          <div className="flex items-center gap-2">
            <Pin className="w-4 h-4 opacity-80" />
            <span>{t.workspace.pinnedFilter}</span>
          </div>
          <span className="text-xs font-mono opacity-80">{pinnedCount}</span>
        </button>
      </div>

      <div className="h-px bg-border/60 mx-1" />

      {/* User Custom Folders Tree */}
      <div className="space-y-1.5 flex-1">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t.workspace.folders}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => handleOpenCreate(null, e)}
            className="h-6 w-6 rounded text-muted-foreground hover:text-foreground cursor-pointer"
            title={t.workspace.newFolder}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {folders.length === 0 ? (
          <div className="py-4 px-2 text-center text-xs text-muted-foreground/70 border border-dashed border-border/60 rounded-md">
            <p>{t.workspace.noFoldersYet}</p>
            <Button
              variant="link"
              size="sm"
              onClick={(e) => handleOpenCreate(null, e)}
              className="h-auto p-0 text-xs text-foreground mt-1 cursor-pointer"
            >
              + {t.workspace.newFolder}
            </Button>
          </div>
        ) : (
          <div className="space-y-0.5">
            {tree.map((node) => renderTreeNode(node))}
          </div>
        )}
      </div>

      {/* Create Folder Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-sm bg-card border-border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center gap-1.5">
              <FolderPlus className="w-4 h-4" />
              <span>{createParentId ? t.workspace.newSubFolder : t.workspace.newFolder}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder={t.workspace.folderNamePlaceholder}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleConfirmCreate();
                }
              }}
              className="h-9 text-sm bg-muted/20 border-border"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCreateDialogOpen(false)}
              className="text-sm h-9"
            >
              {t.workspace.cancel}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmCreate}
              disabled={isPending || !newFolderName.trim()}
              className="text-sm h-9"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
              <span>{t.workspace.confirmCreate}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename Folder Dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent className="max-w-sm bg-card border-border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center gap-1.5">
              <Edit2 className="w-4 h-4" />
              <span>{t.workspace.renameFolder}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder={t.workspace.folderNamePlaceholder}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleConfirmRename();
                }
              }}
              className="h-9 text-sm bg-muted/20 border-border"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setRenameDialogOpen(false)}
              className="text-sm h-9"
            >
              {t.workspace.cancel}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmRename}
              disabled={isPending || !renameValue.trim()}
              className="text-sm h-9"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
              <span>{t.workspace.confirmRename}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Folder Dialog (Safe Unlink Warning) */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md bg-card border-border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-destructive flex items-center gap-1.5">
              <Trash2 className="w-4 h-4" />
              <span>{t.workspace.deleteFolderConfirmTitle}</span>
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
              {t.workspace.deleteFolderConfirmDesc}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteDialogOpen(false)}
              className="text-sm h-9"
            >
              {t.workspace.cancel}
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleConfirmDelete}
              disabled={isPending}
              className="text-sm h-9"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
              <span>{t.workspace.confirmDelete}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
