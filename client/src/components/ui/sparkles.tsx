"use client";
import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { resolveCssColor } from "@/lib/theme";
import { getDevicePerformanceProfile } from "@/lib/performance";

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
    const perf = getDevicePerformanceProfile();
    if (!perf.enableParticles) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let isVisible = true;
    let width = (canvas.width = canvas.offsetWidth || 300);
    let height = (canvas.height = canvas.offsetHeight || 100);

    // Cache resolved CSS colors once instead of querying getComputedStyle 120x/sec
    const resolvedBg = background === "transparent" ? "transparent" : resolveCssColor(background, "#282c20");
    const resolvedParticleColor = resolveCssColor(particleColor, "#d2ff00");

    const baseDensity = particleDensity || 120;
    const scaledDensity = perf.tier === "balanced" ? Math.round(baseDensity * 0.5) : baseDensity;
    const count = Math.min(90, Math.max(16, Math.floor((width * height) / (200000 / scaledDensity))));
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

    let lastDraw = 0;
    const minFrameMs = 1000 / perf.targetFps;

    const render = (now = 0) => {
      if (!isVisible || document.hidden) {
        animationFrameId = 0;
        return;
      }
      if (now - lastDraw >= minFrameMs) {
        lastDraw = now;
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
      }

      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!animationFrameId && isVisible && !document.hidden) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              if (isVisible) startLoop();
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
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
