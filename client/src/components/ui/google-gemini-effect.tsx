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
        "relative w-full py-24 sm:py-36 overflow-hidden flex flex-col items-center justify-center bg-[#141517]",
        className
      )}
    >
      <div className="max-w-4xl mx-auto text-center px-4 mb-8 sm:mb-14 relative z-20">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1e2025]/90 border border-white/[0.08] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
          <FontAwesomeIcon icon={faBolt} className="w-3.5 h-3.5 text-[#c86142]" />
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#a19d95]">
            Unified Event Intelligence • Real-Time Concurrency
          </span>
        </div>

        <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-[#f4f1eb] tracking-tight leading-[1.16]">
          {title || "Synthesizing Every Event Signal at Warp Speed"}
        </h2>
        <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl mx-auto leading-relaxed font-normal">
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
          {/* Path 1: Terracotta #c86142 */}
          <motion.path
            d="M 50 80 C 300 80, 350 200, 500 200 C 650 200, 700 80, 950 80"
            stroke="#c86142"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[0] : 1,
            }}
          />

          {/* Path 2: Emerald #16a34a */}
          <motion.path
            d="M 50 140 C 300 140, 380 200, 500 200 C 620 200, 700 140, 950 140"
            stroke="#16a34a"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[1] : 1,
            }}
          />

          {/* Path 3: Cyan #0ea5e9 */}
          <motion.path
            d="M 50 200 L 950 200"
            stroke="#0ea5e9"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[2] : 1,
            }}
          />

          {/* Path 4: Amber #f59e0b */}
          <motion.path
            d="M 50 260 C 300 260, 380 200, 500 200 C 620 200, 700 260, 950 260"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathLengths ? pathLengths[3] : 1,
            }}
          />

          {/* Path 5: Terracotta Glow #e27d5d */}
          <motion.path
            d="M 50 320 C 300 320, 350 200, 500 200 C 650 200, 700 320, 950 320"
            stroke="#e27d5d"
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
            className="group px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-[#181a1e]/90 hover:bg-[#202227] border-2 border-white/[0.2] hover:border-[#c86142] text-[#f4f1eb] font-mono text-xs sm:text-sm font-bold shadow-[0_0_50px_rgba(200,97,66,0.35)] transition-all duration-300 flex items-center gap-3 backdrop-blur-xl active:scale-95"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a] animate-pulse" />
            <span>eventsphere.os/live</span>
            <FontAwesomeIcon icon={faArrowRight} className="text-xs text-[#c86142] group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>
    </div>
  );
};
