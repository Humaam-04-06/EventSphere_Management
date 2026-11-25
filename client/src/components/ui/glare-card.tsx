"use client";
import { cn } from "@/lib/utils";
import React, { useRef } from "react";

export const GlareCard = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const isPointerInside = useRef(false);
  const refElement = useRef<HTMLDivElement>(null);
  const state = useRef({
    glare: {
      x: 50,
      y: 50,
    },
    background: {
      x: 50,
      y: 50,
    },
    rotate: {
      x: 0,
      y: 0,
    },
  });

  return (
    <div
      ref={refElement}
      onPointerMove={(event) => {
        const rotateFactor = 0.4;
        const rect = event.currentTarget.getBoundingClientRect();
        const position = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
        };

        state.current.glare.x = position.x * 100;
        state.current.glare.y = position.y * 100;

        state.current.rotate.x = (position.x - 0.5) * 20 * rotateFactor;
        state.current.rotate.y = (0.5 - position.y) * 20 * rotateFactor;

        if (refElement.current) {
          const { background, rotate, glare } = state.current;
          refElement.current.style.setProperty("--m-x", `${glare.x}%`);
          refElement.current.style.setProperty("--m-y", `${glare.y}%`);
          refElement.current.style.setProperty("--r-x", `${rotate.x}deg`);
          refElement.current.style.setProperty("--r-y", `${rotate.y}deg`);
          refElement.current.style.setProperty("--bg-x", `${background.x}%`);
          refElement.current.style.setProperty("--bg-y", `${background.y}%`);
        }
      }}
      onPointerEnter={() => {
        isPointerInside.current = true;
        if (refElement.current) {
          refElement.current.style.setProperty("--opacity", "1");
        }
      }}
      onPointerLeave={() => {
        isPointerInside.current = false;
        if (refElement.current) {
          refElement.current.style.setProperty("--opacity", "0");
          refElement.current.style.setProperty("--r-x", `0deg`);
          refElement.current.style.setProperty("--r-y", `0deg`);
        }
      }}
      className={cn(
        "relative isolate [contain:layout_style] [perspective:600px] transition-transform duration-300 ease-out cursor-pointer",
        className
      )}
    >
      <div
        className="h-full w-full grid [transform:rotateY(var(--r-x))_rotateX(var(--r-y))] overflow-hidden rounded-[24px] border border-subtle bg-sidebar/90 backdrop-blur-2xl [transform-style:preserve-3d] shadow-[0_20px_50px_rgb(var(--rgb-text-primary)/0.09)]"
        style={{ "--radius": "24px" } as React.CSSProperties}
      >
        <div className="h-full w-full [transform:translateZ(0)] grid [grid-template-areas:'center'] [&>*]:col-start-1 [&>*]:row-start-1">
          {/* Main Content */}
          <div className="h-full w-full flex items-center justify-center [transform:translateZ(1rem)]">
            {children}
          </div>

          {/* Glare Effect Layer */}
          <div
            className="h-full w-full [transform:translateZ(1.2rem)] [background:radial-gradient(farthest-corner_circle_at_var(--m-x)_var(--m-y),rgba(255,255,255,0.35)_10%,rgb(var(--rgb-color-primary)/0.25)_25%,rgba(255,255,255,0)_85%)] opacity-[var(--opacity,0)] transition-opacity duration-300 pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
};
