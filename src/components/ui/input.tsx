import * as React from "react";
import { Input as InputPrimitive } from "@ui-sdk/react/input";
import { cn } from "@/lib/utils";

export type InputProps = Omit<React.ComponentProps<typeof InputPrimitive>, "className"> & {
  className?: string;
};

function Input({ className, ...props }: InputProps) {
  return (
    <InputPrimitive
      className={cn(
        "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
