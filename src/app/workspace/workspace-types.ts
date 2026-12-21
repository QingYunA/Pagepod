import type { ComponentType } from "react";
import {
  Bot,
  BarChart3,
  Boxes,
  Gamepad2,
  Layers,
  Palette,
  Smartphone,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { Project } from "@/db/schema";

export type EditableVisibility = "public" | "private";

export type PinActionKind = "workspace" | "global";

export type CategoryMeta = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
};

export const CATEGORY_ICONS: Record<string, CategoryMeta["icon"]> = {
  all: Layers,
  tools: Wrench,
  ai: Bot,
  games: Gamepad2,
  creative: Palette,
  visualization: BarChart3,
  prototypes: Smartphone,
  animations: Sparkles,
  others: Boxes,
};

export type ProjectRowHandlers = {
  isProjectOwner: (project: Project) => boolean;
  isPending: boolean;
  deletingId: string | null;
  capturingId: string | null;
  copiedSlug: string | null;
  pendingPinAction: { id: string; type: PinActionKind } | null;
  onToggleSelect: (id: string) => void;
  onTogglePin: (id: string, currentPinned: boolean) => void;
  onToggleGlobalPin: (id: string, currentGlobalPinned: boolean) => void;
  onUpdateVisibility: (id: string, visibility: EditableVisibility) => void;
  onShare: (slug: string) => void;
  onRegenerateScreenshot: (id: string) => void;
  onRequestDelete: (project: Project) => void;
};

export type ProjectViewProps = {
  items: Project[];
  isAdmin: boolean;
  selectedIds: string[];
  categoryMap: Record<string, CategoryMeta>;
  handlers: ProjectRowHandlers;
};
