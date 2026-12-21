import { AlertTriangle, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { translations } from "@/lib/i18n/translations";

export default function ReviewStatusBadge({
  status,
  isOverlay = false,
  t,
}: {
  status?: string | null;
  isOverlay?: boolean;
  t: (typeof translations)["en"];
}) {
  if (status === "rejected") {
    return (
      <Badge
        variant="outline"
        className={
          isOverlay
            ? "text-xs px-2 py-0.5 whitespace-nowrap shrink-0 gap-1 backdrop-blur-md bg-destructive/80 border-destructive text-white font-medium"
            : "text-xs px-2 py-0.5 whitespace-nowrap shrink-0 bg-destructive/10 border-destructive/30 text-destructive font-normal"
        }
      >
        <ShieldAlert className="w-3 h-3 mr-0.5" />
        {t.moderation?.statusRejected || "Rejected"}
      </Badge>
    );
  }

  if (status === "pending") {
    return (
      <Badge
        variant="outline"
        className={
          isOverlay
            ? "text-xs px-2 py-0.5 whitespace-nowrap shrink-0 gap-1 backdrop-blur-md bg-amber-500/20 border-amber-500/40 text-amber-300 font-medium"
            : "text-xs px-2 py-0.5 whitespace-nowrap shrink-0 bg-amber-500/10 border-amber-500/30 text-amber-500 font-normal"
        }
      >
        <ShieldAlert className="w-3 h-3 mr-0.5" />
        {t.moderation?.statusPending || "Pending"}
      </Badge>
    );
  }

  if (status === "flagged") {
    return (
      <Badge
        variant="outline"
        className={
          isOverlay
            ? "text-xs px-2 py-0.5 whitespace-nowrap shrink-0 gap-1 backdrop-blur-md bg-amber-600/20 border-amber-600/40 text-amber-300 font-medium"
            : "text-xs px-2 py-0.5 whitespace-nowrap shrink-0 bg-amber-600/10 border-amber-600/30 text-amber-600 font-normal"
        }
      >
        <AlertTriangle className="w-3 h-3 mr-0.5" />
        {t.moderation?.statusFlagged || "Restricted"}
      </Badge>
    );
  }

  return null;
}
