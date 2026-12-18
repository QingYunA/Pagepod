import * as React from "react";
import {
  Checkbox as CheckboxPrimitive,
  CheckboxIndicator,
} from "@ui-sdk/react/checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type CheckboxProps = Omit<
  React.ComponentProps<typeof CheckboxPrimitive>,
  "className" | "children" | "checked" | "defaultChecked" | "onCheckedChange"
> & {
  className?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

function Checkbox({ className, onCheckedChange, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive
      onCheckedChange={(checked) => onCheckedChange?.(checked === true)}
      className={cn(
        "inline-flex h-3.5 w-3.5 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-muted-foreground bg-background text-background transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-checked:border-foreground data-checked:bg-foreground data-indeterminate:border-foreground data-indeterminate:bg-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxIndicator aria-hidden="true">
        <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
      </CheckboxIndicator>
    </CheckboxPrimitive>
  );
}

export { Checkbox };
