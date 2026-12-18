import * as React from "react";
import { cn } from "@/lib/utils";

export type PageContainerSize = "narrow" | "default" | "wide";

const SIZE_CLASS: Record<PageContainerSize, string> = {
  narrow: "max-w-3xl",
  default: "max-w-7xl",
  wide: "max-w-[1400px]",
};

type PageContainerProps = React.HTMLAttributes<HTMLElement> & {
  size?: PageContainerSize;
  as?: "div" | "main" | "section" | "header" | "footer" | "nav";
};

function PageContainer({
  size = "default",
  as: Component = "div",
  className,
  ...props
}: PageContainerProps) {
  return (
    <Component
      className={cn("mx-auto w-full px-4 sm:px-6 lg:px-8", SIZE_CLASS[size], className)}
      {...props}
    />
  );
}

export { PageContainer };
