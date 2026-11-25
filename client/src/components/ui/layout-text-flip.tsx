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
          "relative inline-flex items-center justify-center overflow-hidden rounded-lg sm:rounded-xl border border-subtle bg-surface/95 px-3 py-1 xs:px-4 xs:py-1.5 sm:px-6 sm:py-2.5 font-display text-xl xs:text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink-primary shadow-lg shadow-ink-primary/10 ring-1 ring-brand/40 backdrop-blur-md max-w-full",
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
            className="inline-block whitespace-nowrap text-transparent bg-clip-text bg-gradient-to-r from-brand-deep via-coral-ink to-ink-primary"
          >
            {words[currentIndex]}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
};
