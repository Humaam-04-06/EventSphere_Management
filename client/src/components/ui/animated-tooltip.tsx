"use client";
import React, { useState } from "react";
import {
  motion,
  useTransform,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/utils";

export interface TooltipItem {
  id: number;
  name: string;
  designation: string;
  image: string;
  company?: string;
}

export const AnimatedTooltip = ({
  items,
  className,
}: {
  items: TooltipItem[];
  className?: string;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const springConfig = { stiffness: 100, damping: 6 };
  const x = useMotionValue(0);

  const rotate = useSpring(
    useTransform(x, [-100, 100], [-35, 35]),
    springConfig
  );
  const translateX = useSpring(
    useTransform(x, [-100, 100], [-30, 30]),
    springConfig
  );

  const handleMouseMove = (event: React.MouseEvent<HTMLImageElement>) => {
    const halfWidth = event.currentTarget.offsetWidth / 2;
    x.set(event.nativeEvent.offsetX - halfWidth);
  };

  return (
    <div className={cn("flex flex-row items-center", className)}>
      {items.map((item) => (
        <div
          className="-mr-3 relative group"
          key={item.id}
          onMouseEnter={() => setHoveredIndex(item.id)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence mode="popLayout">
            {hoveredIndex === item.id && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.7 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    type: "spring",
                    stiffness: 260,
                    damping: 10,
                  },
                }}
                exit={{ opacity: 0, y: 15, scale: 0.7 }}
                style={{
                  translateX: translateX,
                  rotate: rotate,
                  whiteSpace: "nowrap",
                }}
                className="absolute -top-16 -left-1/2 translate-x-1/2 flex text-xs flex-col items-center justify-center rounded-xl bg-[#16181b]/95 backdrop-blur-2xl border border-white/[0.14] z-50 shadow-2xl px-3.5 py-1.5 pointer-events-none"
              >
                <div className="absolute inset-x-6 -bottom-px bg-gradient-to-r from-transparent via-[#c86142] to-transparent h-px" />
                <div className="font-bold text-[#f4f1eb] relative z-30 text-xs font-display">
                  {item.name}
                </div>
                <div className="text-[#a19d95] text-[10px] font-mono">
                  {item.designation} {item.company ? `• ${item.company}` : ""}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <img
            onMouseMove={handleMouseMove}
            src={item.image}
            alt={item.name}
            className="object-cover !m-0 !p-0 rounded-full h-9 w-9 sm:h-10 sm:w-10 border-2 border-[#16181b] group-hover:scale-110 group-hover:z-30 relative transition-transform duration-200 shadow-md cursor-pointer"
          />
        </div>
      ))}
    </div>
  );
};
