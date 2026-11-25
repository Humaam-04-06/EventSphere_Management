"use client";
import {
  useScroll,
  useTransform,
  motion,
} from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

export const Timeline = ({
  data,
  className,
  title = "Conference Timeline & Agendas",
  description = "A synchronized multi-track schedule across 3 international stages with sticky time anchors and real-time session progress.",
}: {
  data: TimelineEntry[];
  className?: string;
  title?: string;
  description?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setHeight(rect.height);
    }
  }, [ref, data]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 10%", "end 50%"],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <div
      className={cn("w-full bg-app font-sans md:px-10", className)}
      ref={containerRef}
    >
      {/* Header section matching Aceternity Timeline Demo */}
      <div className="max-w-7xl mx-auto py-16 sm:py-20 px-4 md:px-8 lg:px-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-white/[0.08] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
          <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-ink-secondary">
            Synchronized Timeline • Zero Overlap Conflicts
          </span>
        </div>
        <h2 className="text-2xl sm:text-4xl md:text-5xl mb-4 font-bold font-display text-ink-primary max-w-4xl tracking-tight">
          {title}
        </h2>
        <p className="text-ink-secondary text-sm md:text-base max-w-2xl font-normal leading-relaxed">
          {description}
        </p>
      </div>

      <div ref={ref} className="relative max-w-7xl mx-auto pb-20">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex justify-start pt-10 md:pt-40 md:gap-10"
          >
            {/* Sticky Milestone Anchor matching Aceternity Timeline */}
            <div className="sticky flex flex-col md:flex-row z-40 items-center top-40 self-start max-w-xs lg:max-w-sm md:w-full">
              <div className="h-10 absolute left-3 md:left-3 w-10 rounded-full bg-app border border-white/[0.14] flex items-center justify-center shadow-xl">
                <div className="h-4 w-4 rounded-full bg-surface border border-brand p-2 flex items-center justify-center">
                  <div className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_8px_var(--color-primary)]" />
                </div>
              </div>
              <h3 className="hidden md:block text-xl md:pl-20 md:text-5xl font-bold font-display text-ink-primary/70 tracking-tight">
                {item.title}
              </h3>
            </div>

            {/* Content Container */}
            <div className="relative pl-20 pr-4 md:pl-4 w-full">
              <h3 className="md:hidden block text-2xl mb-4 text-left font-bold font-display text-ink-primary/70">
                {item.title}
              </h3>
              {item.content}
            </div>
          </div>
        ))}

        {/* Scroll beam rail */}
        <div
          style={{
            height: height + "px",
          }}
          className="absolute md:left-8 left-8 top-0 overflow-hidden w-[2px] bg-[linear-gradient(to_bottom,var(--tw-gradient-stops))] from-transparent from-[0%] via-white/[0.15] to-transparent to-[99%] [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] pointer-events-none"
        >
          <motion.div
            style={{
              height: heightTransform,
              opacity: opacityTransform,
            }}
            className="absolute inset-x-0 top-0 w-[2px] bg-gradient-to-t from-brand via-sage to-transparent from-[0%] via-[10%] rounded-full shadow-[0_0_12px_var(--color-primary)]"
          />
        </div>
      </div>
    </div>
  );
};
