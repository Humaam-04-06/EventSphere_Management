"use client";
import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const LampContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center bg-transparent w-full z-0 pt-6 sm:pt-10 pb-6 sm:pb-10",
        className
      )}
    >
      {/* Radiant Transparent Overhead Beam (No opaque bg-app cut-out boxes) */}
      <div className="relative flex w-full h-48 sm:h-56 items-center justify-center isolate z-0 pointer-events-none">
        <motion.div
          initial={{ opacity: 0.45, scaleX: 0.7 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          transition={{
            delay: 0.15,
            duration: 0.8,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(ellipse 62% 78% at 50% 8%, rgb(var(--rgb-color-primary) / 0.24), rgb(var(--rgb-color-sage) / 0.10) 45%, transparent 78%)",
          }}
          className="absolute inset-x-0 top-0 h-48 sm:h-56 w-full max-w-4xl mx-auto"
        />

        <motion.div
          initial={{ width: "8rem", opacity: 0.35 }}
          whileInView={{ width: "18rem", opacity: 0.7 }}
          transition={{
            delay: 0.15,
            duration: 0.8,
            ease: "easeInOut",
          }}
          className="absolute top-5 h-24 rounded-full bg-brand/25 blur-3xl"
        />

        {/* Crisp Horizontal Lamp Bar */}
        <motion.div
          initial={{ width: "12rem", opacity: 0.5 }}
          whileInView={{ width: "26rem", opacity: 1 }}
          transition={{
            delay: 0.15,
            duration: 0.8,
            ease: "easeInOut",
          }}
          className="absolute top-3 h-0.5 max-w-[85vw] bg-gradient-to-r from-transparent via-brand to-transparent"
        />
      </div>

      {/* Heading Content Floating Cleanly Under Beam */}
      <div className="relative z-20 flex -mt-32 sm:-mt-36 flex-col items-center px-4 sm:px-6 w-full max-w-5xl mx-auto text-center">
        {children}
      </div>
    </div>
  );
};
