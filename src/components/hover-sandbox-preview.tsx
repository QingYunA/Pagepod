"use client";

import type { SandboxPreviewProps } from "@/components/sandbox-preview/constants";
import { CardPreview } from "@/components/sandbox-preview/card-preview";
import { CellPreview } from "@/components/sandbox-preview/cell-preview";

interface HoverSandboxPreviewProps extends SandboxPreviewProps {
  variant?: "card" | "table-cell";
}

export default function HoverSandboxPreview({
  variant = "card",
  ...props
}: HoverSandboxPreviewProps) {
  return variant === "table-cell" ? <CellPreview {...props} /> : <CardPreview {...props} />;
}
