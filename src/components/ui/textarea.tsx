import * as React from "react";
import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea";
import { cn } from "@/lib/utils";

export type TextareaProps = Omit<React.ComponentProps<typeof TextareaPrimitive>, "className"> & {
  className?: string;
};

function Textarea({ className, ...props }: TextareaProps) {
  return (
    <TextareaPrimitive
      className={cn(
        "flex min-h-[64px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
