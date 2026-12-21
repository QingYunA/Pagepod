import { Globe } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

type PinOptionsProps = {
  pinLabel: string;
  isPinned: boolean;
  onPinnedChange: (value: boolean) => void;
  globalPinLabel?: string;
  isGlobalPinned?: boolean;
  onGlobalPinnedChange?: (value: boolean) => void;
};

function PinOptions({
  pinLabel,
  isPinned,
  onPinnedChange,
  globalPinLabel,
  isGlobalPinned = false,
  onGlobalPinnedChange,
}: PinOptionsProps) {
  return (
    <div className="flex flex-col justify-end gap-1">
      <label className="flex h-9 cursor-pointer select-none items-center gap-2.5">
        <Checkbox checked={isPinned} onCheckedChange={onPinnedChange} />
        <span className="text-sm font-medium text-foreground">{pinLabel}</span>
      </label>
      {globalPinLabel && onGlobalPinnedChange && (
        <label className="flex h-9 cursor-pointer select-none items-center gap-2.5">
          <Checkbox checked={isGlobalPinned} onCheckedChange={onGlobalPinnedChange} />
          <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <Globe className="w-4 h-4" />
            <span>{globalPinLabel}</span>
          </span>
        </label>
      )}
    </div>
  );
}

export { PinOptions };
