"use client";
import React, { useEffect, useRef, useState, memo, useCallback } from "react";
import { motion, useReducedMotion } from "motion/react";
import { twMerge } from "tailwind-merge";
import { cn } from "@/lib/utils";

export const TextRevealCard = ({
  text,
  revealText,
  children,
  className,
  variant = "card",
  trackClassName,
  textClassName,
  revealTextClassName,
  dividerClassName,
  starColor = "white",
}: {
  text: string;
  revealText: string;
  children?: React.ReactNode;
  className?: string;
  variant?: "card" | "transparent";
  trackClassName?: string;
  textClassName?: string;
  revealTextClassName?: string;
  dividerClassName?: string;
  starColor?: string;
}) => {
  const [widthPercentage, setWidthPercentage] = useState(0);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [left, setLeft] = useState(0);
  const [localWidth, setLocalWidth] = useState(0);
  const [isMouseOver, setIsMouseOver] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const isTransparent = variant === "transparent";

  const updateBounds = useCallback(() => {
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      setLeft(rect.left);
      setLocalWidth(rect.width);
    }
  }, []);

  useEffect(() => {
    updateBounds();
    window.addEventListener("resize", updateBounds);
    return () => window.removeEventListener("resize", updateBounds);
  }, [updateBounds]);

  function mouseMoveHandler(event: React.MouseEvent<HTMLDivElement>) {
    event.preventDefault();

    const { clientX } = event;
    if (cardRef.current && localWidth > 0) {
      const relativeX = clientX - left;
      setWidthPercentage(Math.max(0, Math.min(100, (relativeX / localWidth) * 100)));
    }
  }

  function mouseLeaveHandler() {
    setIsMouseOver(false);
    setWidthPercentage(0);
  }
  function mouseEnterHandler() {
    updateBounds();
    setIsMouseOver(true);
  }
  function touchMoveHandler(event: React.TouchEvent<HTMLDivElement>) {
    event.preventDefault();
    const touch = event.touches[0];
    if (touch && cardRef.current && localWidth > 0) {
      const relativeX = touch.clientX - left;
      setWidthPercentage(Math.max(0, Math.min(100, (relativeX / localWidth) * 100)));
    }
  }

  const rotateDeg = shouldReduceMotion ? 0 : (widthPercentage - 50) * 0.1;
  const revealTransition =
    isMouseOver || shouldReduceMotion ? { duration: 0 } : { duration: 0.4 };

  return (
    <div
      onMouseEnter={mouseEnterHandler}
      onMouseLeave={mouseLeaveHandler}
      onMouseMove={mouseMoveHandler}
      onTouchStart={mouseEnterHandler}
      onTouchEnd={mouseLeaveHandler}
      onTouchMove={touchMoveHandler}
      ref={cardRef}
      className={cn(
        isTransparent
          ? "w-full relative overflow-hidden bg-transparent border-0 p-2 sm:p-4"
          : "bg-[#1d1c20] border border-white/[0.08] w-[40rem] rounded-lg p-8 relative overflow-hidden",
        className
      )}
    >
      {children}

      <div className={cn("h-40 relative flex items-center overflow-hidden", trackClassName)}>
        <motion.div
          style={{
            width: "100%",
          }}
          animate={
            isMouseOver
              ? {
                  opacity: widthPercentage > 0 ? 1 : 0,
                  clipPath: `inset(0 ${100 - widthPercentage}% 0 0)`,
                }
              : {
                  opacity: isTransparent ? 0 : undefined,
                  clipPath: `inset(0 ${100 - widthPercentage}% 0 0)`,
                }
          }
          transition={revealTransition}
          className={cn(
            "absolute inset-x-0 z-20 will-change-transform",
            isTransparent ? "bg-transparent" : "bg-[#1d1c20]"
          )}
        >
          <p
            style={{
              textShadow: isTransparent ? undefined : "4px 4px 15px rgba(0,0,0,0.5)",
            }}
            className={cn(
              isTransparent
                ? "text-base sm:text-[3rem] py-10 font-bold text-neutral-950 dark:text-white bg-transparent"
                : "text-base sm:text-[3rem] py-10 font-bold text-white bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-300",
              revealTextClassName
            )}
          >
            {revealText}
          </p>
        </motion.div>

        <motion.div
          animate={{
            left: `${widthPercentage}%`,
            rotate: `${rotateDeg}deg`,
            opacity: widthPercentage > 0 ? 1 : 0,
          }}
          transition={revealTransition}
          className={cn(
            "h-40 w-[8px] bg-gradient-to-b from-transparent via-neutral-800 to-transparent absolute z-50 will-change-transform",
            dividerClassName
          )}
        ></motion.div>

        <motion.div
          animate={{
            clipPath: `inset(0 0 0 ${widthPercentage}%)`,
          }}
          transition={revealTransition}
          className={cn(
            "relative w-full overflow-hidden",
            !isTransparent && "[mask-image:linear-gradient(to_bottom,transparent,white,transparent)]"
          )}
        >
          <p
            className={cn(
              isTransparent
                ? "text-base sm:text-[3rem] py-10 font-bold text-neutral-700/75 dark:text-neutral-300/65 bg-transparent"
                : "text-base sm:text-[3rem] py-10 font-bold bg-clip-text text-transparent bg-[#323238]",
              textClassName
            )}
          >
            {text}
          </p>
          <MemoizedStars color={starColor} />
        </motion.div>
      </div>
    </div>
  );
};

export const TextRevealCardTitle = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <h2 className={twMerge("text-white text-lg mb-2", className)}>
      {children}
    </h2>
  );
};

export const TextRevealCardDescription = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <p className={twMerge("text-[#a9a9a9] text-sm", className)}>{children}</p>
  );
};

const STAR_FIELD = Array.from({ length: 80 }, (_, idx) => {
  const seed = (n: number) => {
    const x = Math.sin(idx * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    top: seed(1) * 100,
    left: seed(2) * 100,
    dx: seed(3) * 4 - 2,
    dy: seed(4) * 4 - 2,
    opacity: seed(5),
    duration: seed(6) * 10 + 20,
  };
});

const Stars = ({ color = "white" }: { color?: string }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0">
      {STAR_FIELD.map((star, i) => (
        <motion.span
          key={`star-${i}`}
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  top: `calc(${star.top}% + ${star.dy}px)`,
                  left: `calc(${star.left}% + ${star.dx}px)`,
                  opacity: star.opacity,
                  scale: [1, 1.2, 0],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: star.duration,
                  repeat: Infinity,
                  ease: "linear",
                }
          }
          style={{
            position: "absolute",
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `2px`,
            height: `2px`,
            backgroundColor: color,
            borderRadius: "50%",
            zIndex: 1,
          }}
          className="inline-block"
        ></motion.span>
      ))}
    </div>
  );
};

export const MemoizedStars = memo(Stars);
