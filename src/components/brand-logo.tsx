import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: number;
  className?: string;
  decorative?: boolean;
}

export function BrandLogo({ size = 24, className = "w-6 h-6", decorative = false }: BrandLogoProps) {
  return (
    <div className={cn("relative rounded-md overflow-hidden flex items-center justify-center shrink-0", className)}>
      <Image
        src="/brand/pagepod-logo-monochrome.png"
        alt={decorative ? "" : "Pagepod"}
        aria-hidden={decorative || undefined}
        width={size}
        height={size}
        className="w-full h-full object-contain dark:invert dark:mix-blend-screen"
        priority
      />
    </div>
  );
}
