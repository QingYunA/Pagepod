import * as React from "react";
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch";
import { cn } from "@/lib/utils";

export type SwitchProps = Omit<React.ComponentProps<typeof SwitchPrimitive>, "className" | "children"> & {
  className?: string;
};

function Switch({ className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive
      className={cn(
        "relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-input transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-checked:bg-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchThumb className="pointer-events-none block h-3 w-3 translate-x-0.5 rounded-full bg-background shadow-sm transition-transform data-checked:translate-x-3.5" />
    </SwitchPrimitive>
  );
}

export { Switch };
