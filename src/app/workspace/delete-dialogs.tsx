"use client";

import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLanguage } from "@/lib/i18n/context";

interface BatchDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  count: number;
  isPending: boolean;
  onConfirm: () => void;
}

export function BatchDeleteDialog({ open, onOpenChange, count, isPending, onConfirm }: BatchDeleteDialogProps) {
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-card border-border shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-destructive flex items-center gap-1.5">
            <Trash2 className="w-4 h-4" />
            <span>{t.workspace.batchDeleteConfirmTitle}</span>
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
            {t.workspace.batchDeleteConfirmDesc.replace("{count}", String(count))}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            {t.workspace.cancel}
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm} disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
            <span>{t.workspace.batchDeleteConfirmBtn}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface SingleDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  error: string | null;
  isPending: boolean;
  onConfirm: () => void;
}

export function SingleDeleteDialog({ open, onOpenChange, error, isPending, onConfirm }: SingleDeleteDialogProps) {
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-card border-border shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-destructive flex items-center gap-1.5">
            <Trash2 className="w-4 h-4" />
            <span>{t.workspace.deleteTitle}</span>
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
            {t.workspace.deleteConfirmText}
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div role="alert" className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}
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
