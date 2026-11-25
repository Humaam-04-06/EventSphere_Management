"use client";
import { useScroll, useTransform, motion, MotionValue } from "motion/react";
import React, { useRef } from "react";
import { cn } from "@/lib/utils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBolt, faLayerGroup } from "@fortawesome/free-solid-svg-icons";

export const GoogleGeminiEffect = ({
  pathLengths,
  title,
  description,
  className,
}: {
  pathLengths?: MotionValue<number>[];
  title?: string | React.ReactNode;
  description?: string;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "relative w-full py-24 sm:py-36 overflow-hidden flex flex-col items-center justify-center bg-app",
        className
      )}
    >
      <div className="max-w-4xl mx-auto text-center px-4 mb-8 sm:mb-14 relative z-20">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-subtle/75 backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
          <FontAwesomeIcon icon={faBolt} className="w-3.5 h-3.5 text-brand-deep" />
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-ink-secondary">
            Unified Event Intelligence • Real-Time Concurrency
          </span>
        </div>

        <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight leading-[1.16]">
          {title || "Synthesizing Every Event Signal at Warp Speed"}
        </h2>
        <p className="mt-4 text-xs sm:text-sm md:text-base text-ink-secondary max-w-2xl mx-auto leading-relaxed font-normal">
          {description ||
            "Scroll to watch the real-time event signal streams converge into EventSphereOS. 48,000+ attendee sockets, zero double-booking mutexes, and sub-180ms turnstile verification."}
        </p>
      </div>

      {/* SVG Canvas with Animated Converging Paths */}
      <div className="relative w-full max-w-5xl h-[340px] sm:h-[420px] flex items-center justify-center">
        <svg
          viewBox="0 0 1000 400"
          className="w-full h-full absolute inset-0 pointer-events-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Path 1: Moss Green (--color-primary) */}
          <motion.path
            d="M 50 80 C 300 80, 350 200, 500 200 C 650 200, 700 80, 950 80"
            stroke="var(--color-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[0] : 1,
            }}
          />

          {/* Path 2: Dry Sage (--color-sage) */}
          <motion.path
            d="M 50 140 C 300 140, 380 200, 500 200 C 620 200, 700 140, 950 140"
            stroke="var(--color-sage)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[1] : 1,
            }}
          />

          {/* Path 3: Camel (--color-camel) */}
          <motion.path
            d="M 50 200 L 950 200"
            stroke="var(--color-camel)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[2] : 1,
            }}
          />

          {/* Path 4: Salmon (--color-salmon) */}
          <motion.path
            d="M 50 260 C 300 260, 380 200, 500 200 C 620 200, 700 260, 950 260"
            stroke="var(--color-salmon)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[3] : 1,
            }}
          />

          {/* Path 5: Ivory Highlight (--text-primary) */}
          <motion.path
            d="M 50 320 C 300 320, 350 200, 500 200 C 650 200, 700 320, 950 320"
            stroke="var(--text-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[4] : 1,
            }}
          />
        </svg>

        {/* Central Convergence Capsule Button / CTA */}
        <div className="relative z-30">
          <a
            href="#floorplan"
            className="group px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-sidebar/90 hover:bg-surface border-2 border-subtle hover:border-brand text-ink-primary font-mono text-xs sm:text-sm font-bold shadow-[0_0_50px_rgb(var(--rgb-color-primary)/0.35)] transition-all duration-300 flex items-center gap-3 backdrop-blur-xl active:scale-95"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-status-available animate-pulse" />
            <span>eventsphere.os/live</span>
            <FontAwesomeIcon icon={faArrowRight} className="text-xs text-brand-deep group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>
    </div>
  );
};
