/* eslint-disable */
"use client";

import React, { useRef, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { resolveCssColor, useTheme } from "@/lib/theme";

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  radius: number;
  baseRadius: number;
  phase: number;
  oscSpeed: number;
  oscAmp: number;
  isBubble?: boolean;
}

export interface JuiceEffectProps {
  text?: string;
  className?: string;
  color?: string;
  bubbleColor?: string;
  fontSize?: number;
  density?: number;
  scatterRadius?: number;
  scatterStrength?: number;
  viscosity?: number;
  subtext?: string;
}

export function JuiceEffect({
  text = "EVENTSPHERE",
  className,
  color = "var(--text-primary)",
  bubbleColor = "var(--color-primary)",
  fontSize = 90,
  density = 6,
  scatterRadius = 120,
  scatterStrength = 14,
  viscosity = 0.88,
  subtext = "INTERACTIVE JUICE EFFECT • MOVE CURSOR TO SCATTER LIQUID METABALLS",
}: JuiceEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const [dimensions, setDimensions] = useState({ width: 900, height: 260 });
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(180, Math.min(320, Math.floor(w * 0.28)));
      setDimensions({ width: w, height: h });
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const { width, height } = dimensions;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    // 1. Generate text silhouette on offscreen canvas
    const offCanvas = document.createElement("canvas");
    offCanvas.width = width;
    offCanvas.height = height;
    const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });
    if (!offCtx) return;

    // Dynamically calculate responsive font size to fit width
    const calculatedFontSize = Math.min(
      fontSize,
      Math.floor((width / (text.length * 0.65)) * 1.1)
    );

    offCtx.fillStyle = "#ffffff";
    offCtx.font = `900 ${calculatedFontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`;
    offCtx.textAlign = "center";
    offCtx.textBaseline = "middle";
    offCtx.fillText(text, width / 2, height / 2);

    const imgData = offCtx.getImageData(0, 0, width, height).data;
    const particles: Particle[] = [];
    const step = Math.max(5, Math.floor(density));

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const index = (y * width + x) * 4;
        const alpha = imgData[index + 3];

        if (alpha > 128) {
          const jitterX = (Math.random() - 0.5) * 3;
          const jitterY = (Math.random() - 0.5) * 3;
          const posX = x + jitterX;
          const posY = y + jitterY;
          const r = 4 + Math.random() * 6.5;

          particles.push({
            x: posX,
            y: posY,
            originX: posX,
            originY: posY,
            vx: 0,
            vy: 0,
            radius: r,
            baseRadius: r,
            phase: Math.random() * Math.PI * 2,
            oscSpeed: 0.02 + Math.random() * 0.03,
            oscAmp: 1.5 + Math.random() * 2.5,
          });
        }
      }
    }

    // Add rising floating juice bubbles
    const bubbleCount = Math.floor(particles.length * 0.12);
    for (let i = 0; i < bubbleCount; i++) {
      const parent = particles[Math.floor(Math.random() * particles.length)];
      if (!parent) continue;
      particles.push({
        x: parent.originX + (Math.random() - 0.5) * 20,
        y: parent.originY + (Math.random() - 0.5) * 20,
        originX: parent.originX,
        originY: parent.originY,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -0.8 - Math.random() * 1.5,
        radius: 2.5 + Math.random() * 3.5,
        baseRadius: 2.5 + Math.random() * 3.5,
        phase: Math.random() * Math.PI * 2,
        oscSpeed: 0.04 + Math.random() * 0.04,
        oscAmp: 3 + Math.random() * 4,
        isBubble: true,
      });
    }

    let animId: number;
    let time = 0;
    const resolvedColor = resolveCssColor(color, "#3f2a2b");
    const resolvedBubbleColor = resolveCssColor(bubbleColor, "#ff4a1c");

    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      const mouse = mouseRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Buoyancy liquid bobbing
        const buoyancy = Math.sin(time * p.oscSpeed + p.phase) * p.oscAmp;

        if (p.isBubble) {
          // Bubbles continually rise, wobble, and reset
          p.y += p.vy;
          p.x += Math.sin(time * 0.08 + p.phase) * 0.6;
          if (p.y < p.originY - 45 || p.y < 0) {
            p.y = p.originY + 10 + Math.random() * 10;
            p.x = p.originX + (Math.random() - 0.5) * 16;
          }
        } else {
          // Standard fluid particle physics with spring return
          const targetY = p.originY + buoyancy;
          const targetX = p.originX;

          const dxTarget = targetX - p.x;
          const dyTarget = targetY - p.y;
          p.vx += dxTarget * 0.06;
          p.vy += dyTarget * 0.06;

          p.vx *= viscosity;
          p.vy *= viscosity;

          p.x += p.vx;
          p.y += p.vy;
        }

        // Mouse scattering / explosive fluid dispersion
        if (mouse.active) {
          const dxMouse = p.x - mouse.x;
          const dyMouse = p.y - mouse.y;
          const dist = Math.hypot(dxMouse, dyMouse);

          if (dist < scatterRadius && dist > 0) {
            const force = (1 - dist / scatterRadius) * scatterStrength;
            const angle = Math.atan2(dyMouse, dxMouse);
            p.vx += Math.cos(angle) * force;
            p.vy += Math.sin(angle) * force;
          }
        }

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.isBubble ? resolvedBubbleColor : resolvedColor;
        ctx.fill();
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [dimensions, text, color, bubbleColor, fontSize, density, scatterRadius, scatterStrength, viscosity, theme]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative w-full flex flex-col items-center justify-center select-none overflow-hidden py-6 cursor-pointer group",
        className
      )}
    >
      {/* SVG Gooey Filter for genuine fluid metaball surface tension */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="juice-gooey-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      {/* Gooey Canvas */}
      <div
        className="w-full flex items-center justify-center"
        style={{
          filter: "url(#juice-gooey-filter)",
          WebkitFilter: "url(#juice-gooey-filter)",
        }}
      >
        <canvas ref={canvasRef} className="block pointer-events-none" />
      </div>

      {/* Micro Status Subtext */}
      {subtext && (
        <div className="mt-3 text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-ink-secondary/70 flex items-center gap-2 pointer-events-none">
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
          <span>{subtext}</span>
        </div>
      )}
    </div>
  );
}

export default JuiceEffect;
