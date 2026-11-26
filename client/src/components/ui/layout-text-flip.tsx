"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

export const LayoutTextFlip = ({
  text,
  words = ["Global Expos", "Trade Summits", "Industry Pavilions", "B2B Exhibitions"],
  duration = 2800,
  className,
  textClassName,
  pillClassName,
}: {
  text?: string;
  words?: string[];
  duration?: number;
  className?: string;
  textClassName?: string;
  pillClassName?: string;
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!words || words.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, duration);

    return () => clearInterval(interval);
  }, [words, duration]);

  return (
    <span className={cn("inline-flex items-center gap-2 sm:gap-3 flex-wrap justify-center max-w-full", className)}>
      {text && (
        <motion.span
          layoutId="subtext"
          className={cn("text-2xl xs:text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink-primary", textClassName)}
        >
          {text}
        </motion.span>
      )}

      <motion.span
        layout
        className={cn(
          "relative inline-flex items-center justify-center overflow-hidden bg-transparent border-0 px-1.5 py-0 font-brier text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-brand-deep max-w-full",
          pillClassName,
        )}
      >
        <AnimatePresence mode="popLayout">
          <motion.span
            key={currentIndex}
            initial={{ y: -26, opacity: 0, filter: "blur(6px)" }}
            animate={{
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
            }}
            exit={{ y: 30, opacity: 0, filter: "blur(6px)" }}
            transition={{
              duration: 0.45,
              ease: "easeInOut",
            }}
            className="inline-block whitespace-nowrap text-brand-deep"
          >
            {words[currentIndex]}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
};
