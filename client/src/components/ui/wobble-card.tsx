"use client";
import React, { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { LiquidGlass } from "./liquid-glass";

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

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const { clientX, clientY } = event;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (clientX - (rect.left + rect.width / 2)) / 20;
    const y = (clientY - (rect.top + rect.height / 2)) / 20;
    setMousePosition({ x, y });
  };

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
        "mx-auto w-full relative rounded-2xl overflow-hidden shadow-[0_16px_48px_rgba(0,0,0,0.6)]",
        containerClassName
      )}
    >
      <LiquidGlass
        radius={20}
        scale={44}
        aberration={12}
        bevelDepth={28}
        frost={0.35}
        tint={0.06}
        className="w-full h-full border border-white/[0.14] hover:border-[#c86142]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors duration-300"
        style={{
          backgroundColor: "rgba(20, 21, 23, 0.45)",
        }}
      >
        <div
          className="relative h-full [background-image:radial-gradient(88%_100%_at_top,rgba(255,255,255,0.06),rgba(255,255,255,0))] sm:mx-0 sm:rounded-2xl overflow-hidden"
          style={{
            boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.12)",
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
      </LiquidGlass>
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
