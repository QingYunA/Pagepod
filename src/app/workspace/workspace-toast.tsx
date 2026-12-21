"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastMessage = { text: string; type: "success" | "error" };

export function useWorkspaceToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((text: string, type: ToastMessage["type"]) => {
    setToast({ text, type });
  }, []);

  return { toast, showToast };
}

export function WorkspaceToast({ toast }: { toast: ToastMessage | null }) {
  if (!toast) return null;

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className={cn(
        "fixed top-4 right-4 z-50 px-3.5 py-2 rounded-md shadow-lg text-xs font-medium border flex items-center gap-2 animate-in fade-in slide-in-from-top-2",
        toast.type === "success"
          ? "bg-foreground text-background border-border"
          : "bg-destructive text-destructive-foreground border-destructive"
      )}
    >
      {toast.type === "success" ? (
        <Check className="w-3.5 h-3.5" />
      ) : (
        <AlertTriangle className="w-3.5 h-3.5" />
      )}
      <span>{toast.text}</span>
    </div>
  );
}
