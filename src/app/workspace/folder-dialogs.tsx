"use client";

import type { ComponentProps } from "react";
import { Edit2, FolderPlus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n/context";

interface NameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  onValueChange: (value: string) => void;
  onConfirm: () => void;
  isPending: boolean;
}

function FolderNameInput({
  value,
  onValueChange,
  onConfirm,
}: Pick<NameDialogProps, "value" | "onValueChange" | "onConfirm">) {
  const { t } = useLanguage();

  return (
    <div className="py-2">
      <Input
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={t.workspace.folderNamePlaceholder}
        aria-label={t.workspace.folderName}
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onConfirm();
          }
        }}
        className="h-9 text-sm"
      />
    </div>
  );
}

export function CreateFolderDialog({
  isSubFolder,
  ...props
}: NameDialogProps & { isSubFolder: boolean }) {
  const { t } = useLanguage();

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-sm bg-card border-border shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold flex items-center gap-1.5">
            <FolderPlus className="w-4 h-4" />
            <span>{isSubFolder ? t.workspace.newSubFolder : t.workspace.newFolder}</span>
          </DialogTitle>
        </DialogHeader>
        <FolderNameInput value={props.value} onValueChange={props.onValueChange} onConfirm={props.onConfirm} />
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="ghost" onClick={() => props.onOpenChange(false)}>
            {t.workspace.cancel}
          </Button>
          <Button
            type="button"
            onClick={props.onConfirm}
            disabled={props.isPending || !props.value.trim()}
          >
            {props.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
            <span>{t.workspace.confirmCreate}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function RenameFolderDialog(props: NameDialogProps) {
  const { t } = useLanguage();

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-sm bg-card border-border shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold flex items-center gap-1.5">
            <Edit2 className="w-4 h-4" />
            <span>{t.workspace.renameFolder}</span>
          </DialogTitle>
        </DialogHeader>
        <FolderNameInput value={props.value} onValueChange={props.onValueChange} onConfirm={props.onConfirm} />
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="ghost" onClick={() => props.onOpenChange(false)}>
            {t.workspace.cancel}
          </Button>
          <Button
            type="button"
            onClick={props.onConfirm}
            disabled={props.isPending || !props.value.trim()}
          >
            {props.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
            <span>{t.workspace.confirmRename}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DeleteFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
  finalFocus: ComponentProps<typeof DialogContent>["finalFocus"];
}

export function DeleteFolderDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending,
  finalFocus,
}: DeleteFolderDialogProps) {
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-card border-border shadow-xl" finalFocus={finalFocus}>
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
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            {t.workspace.cancel}
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm} disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
            <span>{t.workspace.confirmDelete}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
