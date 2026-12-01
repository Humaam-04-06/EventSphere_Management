"use client";
import React, { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { getDevicePerformanceProfile } from "@/lib/performance";

export const WobbleCard = ({
  children,
  containerClassName,
  className,
}: {
  children: React.ReactNode;
  containerClassName?: string;
  className?: string;
}) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const perf = getDevicePerformanceProfile();
  const enableInteractive =
    perf.tier === "high" && !perf.isCoarsePointer && !perf.prefersReducedMotion;

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (!enableInteractive) return;
    const { clientX, clientY } = event;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (clientX - (rect.left + rect.width / 2)) / 20;
    const y = (clientY - (rect.top + rect.height / 2)) / 20;
    setMousePosition({ x, y });
  };

  if (!enableInteractive) {
    return (
      <section
        className={cn(
          "mx-auto w-full relative rounded-2xl overflow-hidden border border-subtle/75 shadow-[0_12px_40px_rgb(var(--rgb-text-primary)/0.09)]",
          containerClassName
        )}
      >
        <div
          className="relative h-full sm:mx-0 sm:rounded-2xl overflow-hidden"
          style={{
            backgroundImage:
              "radial-gradient(88% 100% at top, var(--glass-specular), transparent)",
            boxShadow:
              "0 12px 36px rgb(var(--rgb-text-primary)/0.09), inset 0 1px 0 var(--glass-specular)",
          }}
        >
          <div className={cn("h-full px-4 py-8 sm:px-8 sm:py-10", className)}>
            {children}
          </div>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => {
        setIsHovering(false);
        setMousePosition({ x: 0, y: 0 });
      }}
      style={{
        transform: isHovering
          ? `translate3d(${mousePosition.x}px, ${mousePosition.y}px, 0) scale3d(1, 1, 1)`
          : "translate3d(0px, 0px, 0) scale3d(1, 1, 1)",
        transition: "transform 0.1s ease-out",
      }}
      className={cn(
        "mx-auto w-full relative rounded-2xl overflow-hidden backdrop-blur-2xl border border-subtle/75 shadow-[0_12px_40px_rgb(var(--rgb-text-primary)/0.09)]",
        containerClassName
      )}
    >
      <div
        className="relative h-full sm:mx-0 sm:rounded-2xl overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(88% 100% at top, var(--glass-specular), transparent)",
          boxShadow:
            "0 12px 36px rgb(var(--rgb-text-primary)/0.09), inset 0 1px 0 var(--glass-specular)",
        }}
      >
        <motion.div
          style={{
            transform: isHovering
              ? `translate3d(${-mousePosition.x}px, ${-mousePosition.y}px, 0) scale3d(1.02, 1.02, 1)`
              : "translate3d(0px, 0px, 0) scale3d(1, 1, 1)",
            transition: "transform 0.1s ease-out",
          }}
          className={cn("h-full px-4 py-8 sm:px-8 sm:py-10", className)}
        >
          <Noise />
          {children}
        </motion.div>
      </div>
    </motion.section>
  );
};

const Noise = () => {
  return (
    <div
      className="absolute inset-0 w-full h-full scale-[1.2] transform opacity-5 [mask-image:radial-gradient(#fff,transparent,75%)] pointer-events-none"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        backgroundSize: "180px 180px",
      }}
    ></div>
  );
};
