"use client";
import React, { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/utils";

type LinkPreviewProps = {
  children: React.ReactNode;
  url?: string;
  className?: string;
  isStatic?: boolean;
  imageSrc?: string;
  title?: string;
  description?: string;
  badge?: string;
  width?: number;
  height?: number;
};

export const LinkPreview = ({
  children,
  url = "#",
  className,
  isStatic = true,
  imageSrc = "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80",
  title,
  description,
  badge,
  width = 240,
  height = 135,
}: LinkPreviewProps) => {
  const [isOpen, setOpen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const _x = useMotionValue(0);
  const springX = useSpring(_x, { stiffness: 120, damping: 15 });

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const targetWidth = rect.width;
    const clientX = event.clientX;
    const leftX = clientX - rect.left;
    const centerOffset = leftX - targetWidth / 2;
    _x.set(centerOffset);
  };

  return (
    <span className="relative inline-block">
      <a
        href={url}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className={cn(
          "cursor-pointer transition-colors duration-200 inline-flex items-center",
          className
        )}
      >
        {children}
      </a>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.88 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                type: "spring",
                stiffness: 280,
                damping: 20,
              },
            }}
            exit={{ opacity: 0, y: 8, scale: 0.88 }}
            className="absolute pointer-events-none z-[100] -top-44 left-1/2 -translate-x-1/2 rounded-2xl shadow-2xl shadow-black/90 bg-sidebar/95 backdrop-blur-2xl p-2 border border-white/[0.14] text-left"
            style={{ x: springX, width: width + 16 }}
          >
            {/* Thumbnail Image Container */}
            <div className="relative rounded-xl overflow-hidden bg-surface-deep border border-white/[0.08]">
              <img
                src={imageSrc}
                alt={title || "Link Preview"}
                className={cn(
                  "object-cover w-full h-[125px] transition-opacity duration-300",
                  imageLoaded ? "opacity-100" : "opacity-75"
                )}
                onLoad={() => setImageLoaded(true)}
              />
              {badge && (
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/[0.1] text-[10px] font-mono font-bold text-brand">
                  {badge}
                </div>
              )}
            </div>

            {/* Optional Caption Info */}
            {(title || description) && (
              <div className="pt-2 px-1 pb-0.5">
                {title && (
                  <div className="text-xs font-bold text-ink-primary font-display truncate">
                    {title}
                  </div>
                )}
                {description && (
                  <div className="text-[10px] font-mono text-ink-secondary truncate">
                    {description}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
};
