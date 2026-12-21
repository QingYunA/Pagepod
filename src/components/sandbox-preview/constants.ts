import {
  Wrench,
  Gamepad2,
  BarChart3,
  Smartphone,
  Sparkles,
  Layers,
  Bot,
  Palette,
} from "lucide-react";

export type IconComponent = React.ComponentType<{ className?: string }>;

export interface SandboxPreviewProps {
  slug: string;
  title: string;
  category?: string;
  fileSize?: number;
  screenshotUrl?: string | null;
  openRunnerText?: string;
  icon?: IconComponent;
}

export const CHARGE_DURATION_MS = 600;
export const TIMEOUT_DURATION_MS = 6500;

export const CARD_RADIUS = 12;
export const CARD_CIRCUMFERENCE = 2 * Math.PI * CARD_RADIUS;

export const CELL_RADIUS = 9;
export const CELL_CIRCUMFERENCE = 2 * Math.PI * CELL_RADIUS;

export const CATEGORY_BACKGROUND_ICONS: Record<string, IconComponent> = {
  tools: Wrench,
  ai: Bot,
  games: Gamepad2,
  creative: Palette,
  visualization: BarChart3,
  prototypes: Smartphone,
  animations: Sparkles,
  others: Layers,
};

export function formatSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
