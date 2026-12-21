"use client";

import * as React from "react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";

interface BorderTrailProps {
  className?: string;
  size?: number;
  duration?: number;
  delay?: number;
  active?: boolean;
  style?: React.CSSProperties;
}

/**
 * Monochrome architectural border trail inspired by Motion Primitives.
 * Traces a single-pixel hairline perimeter using CSS offset-path + mask-composite.
 */
export function BorderTrail({
  className,
  size = 96,
  duration = 8,
  delay = 0,
  active = false,
  style,
}: BorderTrailProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return null;
  }

  const transition: Transition = {
    repeat: Infinity,
    duration: active ? Math.max(2.2, duration * 0.35) : duration,
    ease: "linear",
    delay,
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]"
    >
      <motion.div
        className={cn(
          "absolute aspect-square transition-opacity duration-300",
          active ? "opacity-100" : "opacity-65 group-hover/stage:opacity-100",
          className
        )}
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          background:
            "radial-gradient(circle, var(--border-trail-color) 0%, transparent 72%)",
          ...style,
        }}
        animate={{
          offsetDistance: ["0%", "100%"],
        }}
        transition={transition}
      />
    </div>
  );
}
