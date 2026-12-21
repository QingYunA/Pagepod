import {
  Bot,
  BarChart3,
  Gamepad2,
  Layers,
  Palette,
  Smartphone,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_IDS = [
  "tools",
  "ai",
  "games",
  "creative",
  "visualization",
  "prototypes",
  "animations",
  "others",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  tools: Wrench,
  ai: Bot,
  games: Gamepad2,
  creative: Palette,
  visualization: BarChart3,
  prototypes: Smartphone,
  animations: Sparkles,
  others: Layers,
};

export function isCategoryId(value: string): value is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}

export function toCategoryId(value: string): CategoryId {
  return isCategoryId(value) ? value : "others";
}
