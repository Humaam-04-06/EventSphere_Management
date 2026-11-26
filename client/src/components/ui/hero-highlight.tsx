"use client";
import React from "react";
import { cn } from "@/lib/utils";
import { useMotionValue, motion, useMotionTemplate } from "motion/react";

export const HeroHighlight = ({
  children,
  className,
  containerClassName,
}: {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
}) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({
    currentTarget,
    clientX,
    clientY,
  }: React.MouseEvent<HTMLDivElement>) {
    if (!currentTarget) return;
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center w-full group overflow-hidden bg-surface-deep",
        containerClassName
      )}
      onMouseMove={handleMouseMove}
    >
      {/* 1. Base Static Dot Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: `radial-gradient(rgb(var(--rgb-text-primary) / 0.12) 1.2px, transparent 1.2px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* 2. Interactive Cursor-Tracking Glowing Radial Spotlight Dot Grid */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
        style={{
          backgroundImage: `radial-gradient(var(--color-primary) 1.8px, transparent 1.8px)`,
          backgroundSize: "24px 24px",
          WebkitMaskImage: useMotionTemplate`
            radial-gradient(
              320px circle at ${mouseX}px ${mouseY}px,
              black 0%,
              transparent 100%
            )
          `,
          maskImage: useMotionTemplate`
            radial-gradient(
              320px circle at ${mouseX}px ${mouseY}px,
              black 0%,
              transparent 100%
            )
          `,
        }}
      />

      <div className={cn("relative z-10 w-full", className)}>{children}</div>
    </div>
  );
};

export const Highlight = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <motion.span
      initial={{
        backgroundSize: "0% 2px",
      }}
      whileInView={{
        backgroundSize: "100% 2px",
      }}
      transition={{
        duration: 1.0,
        ease: "easeInOut",
        delay: 0.2,
      }}
      style={{
        backgroundImage: "linear-gradient(to right, var(--color-primary), var(--color-sage))",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "left bottom",
        display: "inline",
      }}
      className={cn(
        "relative inline-block pb-1 text-brand-deep dark:text-camel font-bold bg-transparent border-0 shadow-none",
        className
      )}
    >
      {children}
    </motion.span>
  );
};
