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
  badge?: string;
  badgeColor?: string;
  time: string;
  content: React.ReactNode;
}

export const Timeline = ({
  data,
  className,
}: {
  data: TimelineEntry[];
  className?: string;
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
    offset: ["start 15%", "end 80%"],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.08], [0, 1]);

  return (
    <div
      className={cn("w-full font-sans", className)}
      ref={containerRef}
    >
      <div ref={ref} className="relative max-w-7xl mx-auto pb-12 sm:pb-20">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex flex-col md:flex-row justify-start pt-8 sm:pt-14 md:gap-8 lg:gap-12"
          >
            {/* Sticky Time & Milestone Marker */}
            <div className="sticky flex flex-col md:flex-row z-30 items-start md:items-center top-28 sm:top-36 self-start md:w-56 lg:w-72 shrink-0 mb-4 md:mb-0">
              {/* Bullet Node on Timeline Rail */}
              <div className="absolute -left-[5px] sm:-left-[1px] md:left-2 flex items-center justify-center">
                <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[#16181b] border-2 border-white/[0.14] flex items-center justify-center shadow-xl group">
                  <div
                    className="h-3 w-3 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: item.badgeColor || "#c86142",
                      boxShadow: `0 0 12px ${item.badgeColor || "#c86142"}88`,
                    }}
                  />
                </div>
              </div>

              {/* Desktop Time & Track Pill */}
              <div className="hidden md:flex flex-col pl-14 lg:pl-16 pr-4">
                <span className="font-mono font-bold text-lg lg:text-xl text-[#f4f1eb] tracking-tight">
                  {item.time}
                </span>
                {item.badge && (
                  <span
                    className="inline-block mt-1 text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full border border-white/[0.1] w-fit"
                    style={{
                      color: item.badgeColor || "#c86142",
                      backgroundColor: `${item.badgeColor || "#c86142"}15`,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </div>

            {/* Content Area */}
            <div className="relative pl-10 sm:pl-12 md:pl-4 pr-2 sm:pr-4 w-full">
              {/* Mobile Time Header */}
              <div className="md:hidden flex items-center gap-2.5 mb-3">
                <span className="font-mono font-bold text-base text-[#f4f1eb]">
                  {item.time}
                </span>
                {item.badge && (
                  <span
                    className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/[0.1]"
                    style={{
                      color: item.badgeColor || "#c86142",
                      backgroundColor: `${item.badgeColor || "#c86142"}15`,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </div>

              {item.content}
            </div>
          </div>
        ))}

        {/* Vertical Rail Line with Glowing Progress Beam */}
        <div
          style={{
            height: height ? `${height}px` : "100%",
          }}
          className="absolute left-3 sm:left-4 md:left-[23px] top-6 overflow-hidden w-[2px] bg-gradient-to-b from-transparent via-white/[0.12] to-transparent [mask-image:linear-gradient(to_bottom,transparent_0%,black_5%,black_95%,transparent_100%)] pointer-events-none"
        >
          <motion.div
            style={{
              height: heightTransform,
              opacity: opacityTransform,
            }}
            className="absolute inset-x-0 top-0 w-[2px] bg-gradient-to-t from-[#c86142] via-[#e27d5d] to-[#16a34a] rounded-full shadow-[0_0_12px_#c86142]"
          />
        </div>
      </div>
    </div>
  );
};
