"use client";

import { useState, useTransition, type Dispatch, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import type { Folder, Project } from "@/db/schema";
import {
  togglePinAction,
  toggleGlobalPinAction,
  updateVisibilityAction,
  deleteProjectAction,
  createFolderAction,
  updateFolderAction,
  deleteFolderAction,
  batchMoveProjectsAction,
  batchUpdateVisibilityAction,
  batchDeleteProjectsAction,
} from "@/app/actions/manage";
import { useLanguage } from "@/lib/i18n/context";
import type { EditableVisibility, PinActionKind } from "./workspace-types";

interface MutationDeps {
  projects: Project[];
  setProjects: Dispatch<SetStateAction<Project[]>>;
  setFolders: Dispatch<SetStateAction<Folder[]>>;
  selectedIds: string[];
  setSelectedIds: Dispatch<SetStateAction<string[]>>;
  showToast: (text: string, type: "success" | "error") => void;
}

function errorMessage(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback;
}

export function useWorkspaceMutations({
  projects,
  setProjects,
  setFolders,
  selectedIds,
  setSelectedIds,
  showToast,
}: MutationDeps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [capturingId, setCapturingId] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [pendingPinAction, setPendingPinAction] = useState<{
    id: string;
    type: PinActionKind;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);

  const createFolder = async (name: string, parentId?: string | null) => {
    startTransition(async () => {
      try {
        const created = await createFolderAction(name, parentId);
        setFolders((prev) => [...prev, created]);
        showToast(t.workspace.folderCreated, "success");
        router.refresh();
      } catch (err) {
        showToast(errorMessage(err, t.workspace.folderCreateFail), "error");
      }
    });
  };

  const renameFolder = async (folderId: string, name: string) => {
    startTransition(async () => {
      try {
        const updated = await updateFolderAction(folderId, { name });
        setFolders((prev) => prev.map((f) => (f.id === folderId ? updated : f)));
        showToast(t.workspace.folderRenamed, "success");
        router.refresh();
      } catch (err) {
        showToast(errorMessage(err, t.workspace.folderRenameFail), "error");
      }
    });
  };

  const deleteFolder = async (folderId: string) => {
    startTransition(async () => {
      try {
        await deleteFolderAction(folderId);
        setFolders((prev) => prev.filter((f) => f.id !== folderId && f.parentId !== folderId));
        setProjects((prev) =>
          prev.map((p) => (p.folderId === folderId ? { ...p, folderId: null } : p))
        );
        showToast(t.workspace.folderDeleted, "success");
        router.refresh();
      } catch (err) {
        showToast(errorMessage(err, t.workspace.folderDeleteFail), "error");
      }
    });
  };

  const batchMove = async (targetFolderId: string | null) => {
    startTransition(async () => {
      try {
        await batchMoveProjectsAction(selectedIds, targetFolderId);
        setProjects((prev) =>
          prev.map((p) => (selectedIds.includes(p.id) ? { ...p, folderId: targetFolderId } : p))
        );
        setSelectedIds([]);
        showToast(t.workspace.batchActionSuccess, "success");
        router.refresh();
      } catch (err) {
        showToast(errorMessage(err, t.workspace.batchActionFailed), "error");
      }
    });
  };

  const batchVisibility = (visibility: EditableVisibility) => {
    startTransition(async () => {
      try {
        await batchUpdateVisibilityAction(selectedIds, visibility);
        setProjects((prev) =>
          prev.map((p) => (selectedIds.includes(p.id) ? { ...p, visibility } : p))
        );
        setSelectedIds([]);
        showToast(t.workspace.batchActionSuccess, "success");
        router.refresh();
      } catch (err) {
        showToast(errorMessage(err, t.workspace.batchActionFailed), "error");
      }
    });
  };

  const batchDelete = () => {
    startTransition(async () => {
      try {
        await batchDeleteProjectsAction(selectedIds);
        setProjects((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
        setSelectedIds([]);
        setBatchDeleteOpen(false);
        showToast(t.workspace.batchDeleteSuccess, "success");
        router.refresh();
      } catch (err) {
        showToast(errorMessage(err, t.workspace.batchDeleteFail), "error");
      }
    });
  };

  const togglePin = (id: string, currentPinned: boolean) => {
    setPendingPinAction({ id, type: "workspace" });
    startTransition(async () => {
      try {
        await togglePinAction(id, currentPinned);
        setProjects((prev) =>
          prev.map((p) =>
            p.id === id
              ? { ...p, isPinned: !currentPinned, pinnedAt: !currentPinned ? new Date() : null }
              : p
          )
        );
        showToast(
          !currentPinned ? t.workspace.pinWorkspaceSuccess : t.workspace.unpinWorkspaceSuccess,
          "success"
        );
      } catch {
        showToast(t.workspace.pinFail, "error");
      } finally {
        setPendingPinAction(null);
      }
    });
  };

  const toggleGlobalPin = (id: string, currentGlobalPinned: boolean) => {
    setPendingPinAction({ id, type: "global" });
    startTransition(async () => {
      try {
        await toggleGlobalPinAction(id, currentGlobalPinned);
        setProjects((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  isGlobalPinned: !currentGlobalPinned,
                  globalPinnedAt: !currentGlobalPinned ? new Date() : null,
                }
              : p
          )
        );
        showToast(
          !currentGlobalPinned ? t.workspace.pinGlobalSuccess : t.workspace.unpinGlobalSuccess,
          "success"
        );
      } catch {
        showToast(t.workspace.globalPinForbidden, "error");
      } finally {
        setPendingPinAction(null);
      }
    });
  };

  const updateVisibility = (id: string, visibility: EditableVisibility) => {
    const previous = projects.find((p) => p.id === id)?.visibility;
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, visibility } : p)));
    startTransition(async () => {
      try {
        await updateVisibilityAction(id, visibility);
        showToast(
          t.workspace.visibilityUpdated.replace(
            "{visibility}",
            visibility === "public" ? t.workspace.visibilityPublic : t.workspace.visibilityPrivate
          ),
          "success"
        );
      } catch {
        if (previous) {
          setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, visibility: previous } : p)));
        }
        showToast(t.workspace.visibilityUpdateFail, "error");
      }
    });
  };

  const deleteProject = (id: string) => {
    setDeletingId(id);
    startTransition(async () => {
      try {
        await deleteProjectAction(id);
        setProjects((prev) => prev.filter((p) => p.id !== id));
        setSelectedIds((prev) => prev.filter((item) => item !== id));
        setDeleteTarget(null);
        showToast(t.workspace.deleteSuccessToast, "success");
        router.refresh();
      } catch (err) {
        setDeleteError(errorMessage(err, t.workspace.deleteFailToast));
      } finally {
        setDeletingId(null);
      }
    });
  };

  const requestDelete = (project: Project) => {
    setDeleteError(null);
    setDeleteTarget(project);
  };

  const regenerateScreenshot = async (id: string) => {
    if (capturingId) return;
    setCapturingId(id);
    try {
      const res = await fetch(`/api/projects/${id}/screenshot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "capture" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || t.workspace.screenshotFail, "error");
      } else {
        showToast(t.workspace.screenshotUpdated, "success");
        router.refresh();
      }
    } catch {
      showToast(t.workspace.screenshotNetworkFail, "error");
    } finally {
      setCapturingId(null);
    }
  };

  const share = async (slug: string) => {
    const url = `${window.location.origin}/p/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
      showToast(t.workspace.linkCopied, "success");
    } catch {
      return;
    }
  };

  return {
    isPending,
    deletingId,
    capturingId,
    copiedSlug,
    pendingPinAction,
    deleteTarget,
    setDeleteTarget,
    deleteError,
    batchDeleteOpen,
    setBatchDeleteOpen,
    createFolder,
    renameFolder,
    deleteFolder,
    batchMove,
    batchVisibility,
    batchDelete,
    togglePin,
    toggleGlobalPin,
    updateVisibility,
    deleteProject,
    requestDelete,
    regenerateScreenshot,
    share,
  };
}
