"use client";

import * as React from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/utils";

interface CursorSpotlightProps {
  className?: string;
  size?: number;
  containerRef: React.RefObject<HTMLElement | null>;
}

/**
 * Subtle monochrome pointer-following surface sheen inspired by Motion Primitives.
 * Updates via MotionValue + spring physics with zero React re-renders.
 */
export function CursorSpotlight({
  className,
  size = 340,
  containerRef,
}: CursorSpotlightProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = React.useState(false);

  const rawX = useMotionValue(-size);
  const rawY = useMotionValue(-size);

  const springX = useSpring(rawX, { stiffness: 260, damping: 32, mass: 0.25 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 32, mass: 0.25 });

  React.useEffect(() => {
    if (prefersReducedMotion) return;
    const el = containerRef.current;
    if (!el) return;

    const handleMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      rawX.set(event.clientX - rect.left);
      rawY.set(event.clientY - rect.top);
      setVisible(true);
    };

    const handleLeave = () => {
      setVisible(false);
    };

    el.addEventListener("pointermove", handleMove, { passive: true });
    el.addEventListener("pointerleave", handleLeave, { passive: true });

    return () => {
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
    };
  }, [containerRef, prefersReducedMotion, rawX, rawY]);

  const background = useMotionTemplate`radial-gradient(${size}px circle at ${springX}px ${springY}px, var(--spotlight-color), transparent 72%)`;

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300",
        visible ? "opacity-100" : "opacity-0",
        className
      )}
      style={{ background }}
    />
  );
}
