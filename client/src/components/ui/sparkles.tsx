"use client";
import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { resolveCssColor } from "@/lib/theme";

type ParticlesProps = {
  id?: string;
  className?: string;
  background?: string;
  particleSize?: number;
  minSize?: number;
  maxSize?: number;
  speed?: number;
  particleColor?: string;
  particleDensity?: number;
};

export const SparklesCore = ({
  className,
  background = "transparent",
  minSize = 0.4,
  maxSize = 1.2,
  speed = 1,
  particleColor = "var(--color-primary)",
  particleDensity = 120,
}: ParticlesProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth || 300);
    let height = (canvas.height = canvas.offsetHeight || 100);

    const density = particleDensity || 120;
    const count = Math.min(160, Math.max(25, Math.floor((width * height) / (200000 / density))));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * (maxSize - minSize) + minSize,
      speedX: (Math.random() - 0.5) * 0.5 * speed,
      speedY: (Math.random() - 0.5) * 0.5 * speed,
      opacity: Math.random() * 0.8 + 0.2,
      fadeSpeed: (Math.random() * 0.02 + 0.005) * (Math.random() > 0.5 ? 1 : -1),
    }));

    const resize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 300;
      height = canvas.height = canvas.offsetHeight || 100;
    };
    window.addEventListener("resize", resize);

    const render = () => {
      const resolvedBg = background === "transparent" ? "transparent" : resolveCssColor(background, "#f7ede2");
      const resolvedParticleColor = resolveCssColor(particleColor, "#84a59d");
      ctx.clearRect(0, 0, width, height);
      if (resolvedBg !== "transparent") {
        ctx.fillStyle = resolvedBg;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.fillStyle = resolvedParticleColor;
      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        p.opacity += p.fadeSpeed;
        if (p.opacity > 1) {
          p.opacity = 1;
          p.fadeSpeed = -Math.abs(p.fadeSpeed);
        } else if (p.opacity < 0.15) {
          p.opacity = 0.15;
          p.fadeSpeed = Math.abs(p.fadeSpeed);
        }

        ctx.globalAlpha = Math.max(0, Math.min(1, p.opacity));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, [background, minSize, maxSize, speed, particleColor, particleDensity]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("h-full w-full pointer-events-none block", className)}
    />
  );
};
