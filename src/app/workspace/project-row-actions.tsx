"use client";

import Link from "next/link";
import { Check, Camera, Edit3, HelpCircle, Loader2, MoreHorizontal, Share2, Trash2 } from "lucide-react";
import type { Project } from "@/db/schema";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/lib/i18n/context";
import { createAppealMailtoUrl } from "@/lib/moderation/types";
import type { ProjectRowHandlers } from "./workspace-types";

interface ProjectRowActionsProps {
  item: Project;
  handlers: ProjectRowHandlers;
}

export default function ProjectRowActions({ item, handlers }: ProjectRowActionsProps) {
  const { t } = useLanguage();
  const { isPending, capturingId, deletingId, copiedSlug } = handlers;
  const canAppeal = item.reviewStatus === "rejected" || item.reviewStatus === "flagged";
  const isCapturing = capturingId === item.id;
  const isDeleting = deletingId === item.id;

  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => handlers.onShare(item.slug)}
        className="text-muted-foreground hover:text-foreground"
        title={t.workspace.copyRunnerLink}
        aria-label={t.workspace.copyRunnerLink}
      >
        {copiedSlug === item.slug ? (
          <Check className="w-4 h-4 text-emerald-500" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground hover:text-foreground"
        title={t.workspace.editCodeOnline}
        aria-label={t.workspace.editCodeOnline}
        render={<Link href={`/workspace/projects/${item.id}/edit`} />}
      >
        <Edit3 className="w-4 h-4" />
      </Button>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground data-open:bg-accent"
              title={t.workspace.moreActions}
              aria-label={t.workspace.moreActions}
            />
          }
        >
          {isCapturing || isDeleting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MoreHorizontal className="w-4 h-4" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {canAppeal && (
            <DropdownMenuItem
              className="gap-2 cursor-pointer"
              render={<Link href={createAppealMailtoUrl(item)} />}
            >
              <HelpCircle className="w-4 h-4" />
              <span>{t.workspace.appealReview}</span>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            disabled={isCapturing || isPending}
            onSelect={() => handlers.onRegenerateScreenshot(item.id)}
            className="gap-2 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>{t.workspace.regenerateScreenshot}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={isDeleting || isPending}
            onSelect={() => handlers.onRequestDelete(item)}
            className="gap-2 cursor-pointer text-destructive data-highlighted:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.workspace.deleteTitle}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
