"use client";

import { useMotionValue, motion, useMotionTemplate } from "motion/react";
import React, { MouseEvent as ReactMouseEvent } from "react";
import { cn } from "@/lib/utils";

export const CardSpotlight = ({
  children,
  radius = 350,
  color = "var(--color-primary)",
  className,
  ...props
}: {
  radius?: number;
  color?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({
    currentTarget,
    clientX,
    clientY,
  }: ReactMouseEvent<HTMLDivElement>) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      className={cn(
        "group/spotlight relative p-6 sm:p-8 rounded-2xl border border-subtle/75 hover:border-subtle bg-sidebar/70 backdrop-blur-2xl overflow-hidden shadow-[0_12px_40px_rgb(var(--rgb-text-primary)/0.09),inset_0_1px_0_0_rgba(255,255,255,0.75)] transition-all duration-300",
        className
      )}
      onMouseMove={handleMouseMove}
      {...props}
    >
      {/* Background Architectural Dot Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `radial-gradient(rgb(var(--rgb-text-primary) / 0.15) 1px, transparent 1px)`,
          backgroundSize: "20px 20px",
        }}
      />

      {/* Dynamic Cursor Spotlight Radial Glow */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100 z-0"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              ${radius}px circle at ${mouseX}px ${mouseY}px,
              color-mix(in srgb, ${color} 19%, transparent),
              transparent 75%
            )
          `,
        }}
      />

      {/* Dynamic Cursor Spotlight Dot Matrix Highlight */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100 z-0"
        style={{
          backgroundImage: `radial-gradient(${color} 1.4px, transparent 1.4px)`,
          backgroundSize: "20px 20px",
          WebkitMaskImage: useMotionTemplate`
            radial-gradient(
              ${radius * 0.85}px circle at ${mouseX}px ${mouseY}px,
              black 0%,
              transparent 100%
            )
          `,
          maskImage: useMotionTemplate`
            radial-gradient(
              ${radius * 0.85}px circle at ${mouseX}px ${mouseY}px,
              black 0%,
              transparent 100%
            )
          `,
        }}
      />

      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};
