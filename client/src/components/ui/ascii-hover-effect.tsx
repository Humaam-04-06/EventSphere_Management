"use client";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// 70-Level High-Detail ASCII Density Ramp from ascii-generator skill
const ASCII_RAMP =
  "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. ";

export const AsciiHoverEffect = ({
  className,
  rows = 14,
  cols = 80,
}: {
  className?: string;
  rows?: number;
  cols?: number;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [tick, setTick] = useState(0);

  // Subtle organic matrix jitter animation loop
  useEffect(() => {
    let animId: number;
    const loop = () => {
      setTick((prev) => (prev + 1) % 1000);
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setMousePos({ x, y });
  };

  // Generate ASCII Characters Grid based on cursor distance & density mapping
  const renderGrid = () => {
    const lines: string[] = [];

    for (let r = 0; r < rows; r++) {
      let line = "";
      const rowY = r / rows;

      for (let c = 0; c < cols; c++) {
        const colX = c / cols;

        let brightness = 0.08; // Base ambient background density

        if (mousePos && isHovered) {
          const dx = colX - mousePos.x;
          const dy = rowY - mousePos.y;
          const dist = Math.hypot(dx, dy * 1.8);
          const radius = 0.22;
          const ripple = Math.exp((-dist * dist) / (2 * radius * radius));
          brightness += ripple * 0.92;
        }

        // Slight organic cybernetic noise jitter
        const noise = Math.sin(colX * 20 + rowY * 15 + tick * 0.05) * 0.04;
        brightness = Math.max(0, Math.min(1, brightness + noise));

        // Density mapping to character ramp
        const charIdx = Math.floor((1 - brightness) * (ASCII_RAMP.length - 1));
        line += ASCII_RAMP[Math.max(0, Math.min(ASCII_RAMP.length - 1, charIdx))];
      }
      lines.push(line);
    }
    return lines.join("\n");
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setMousePos(null);
      }}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-surface-deep border border-subtle/75 p-4 font-mono select-none cursor-crosshair group",
        className
      )}
    >
      <div className="absolute top-2 left-4 text-[10px] font-mono uppercase text-ink-secondary tracking-widest flex items-center gap-2 z-10 pointer-events-none">
        <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
        <span>CYBERNETIC ASCII CONCURRENCY MATRIX • HOVER TO ILLUMINATE</span>
      </div>

      <pre
        className="text-[9px] sm:text-[11px] leading-tight text-ink-secondary group-hover:text-brand-deep transition-colors duration-200 overflow-x-hidden whitespace-pre font-mono pt-4 select-none opacity-80"
        style={{
          fontFamily: "'Courier New', Courier, monospace",
          letterSpacing: "0.15em",
        }}
      >
        {renderGrid()}
      </pre>

      <div className="absolute bottom-2 right-4 text-[9px] font-mono text-ink-secondary/70 pointer-events-none">
        <span>70-Level Grayscale Density Mapping Engine</span>
      </div>
    </div>
  );
};
