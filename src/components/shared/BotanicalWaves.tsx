"use client";

import React, { useEffect, useRef } from "react";

interface BotanicalWavesProps {
  className?: string;
  dotColor?: string;
}

export function BotanicalWaves({
  className = "",
  dotColor = "rgba(182, 209, 192, 0.42)",
}: BotanicalWavesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    let width = 0;
    let height = 0;
    let time = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);

    const spacing = 18;

    const render = () => {
      time += 0.018;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const baseX = col * spacing;
          const baseY = row * spacing;

          const wave =
            Math.sin(col * 0.22 + time * 1.4) * 0.5 +
            Math.cos(row * 0.26 - time * 1.1) * 0.5;
          const offsetY = wave * 4;

          let radius = 0.95 + (wave + 1) * 0.65;
          let alphaBoost = 0;

          if (pointer.active) {
            const dx = baseX - pointer.x;
            const dy = baseY - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 110) {
              const factor = 1 - dist / 110;
              radius += factor * 1.5;
              alphaBoost = factor * 0.35;
            }
          }

          // Smooth radial edge fade so dots blend softly into the dark surface
          const nx = (baseX / Math.max(width, 1)) * 2 - 1;
          const ny = (baseY / Math.max(height, 1)) * 2 - 1;
          const edgeDist = Math.hypot(nx * 0.9, ny);
          const fade = Math.max(0, 1 - Math.max(0, edgeDist - 0.35) / 0.8);

          if (fade <= 0.02) continue;

          ctx.globalAlpha = Math.min(1, fade * (0.45 + alphaBoost));
          ctx.fillStyle = dotColor;
          ctx.beginPath();
          ctx.arc(baseX, baseY + offsetY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
    };
  }, [dotColor]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full block pointer-events-auto ${className}`}
      aria-hidden="true"
    />
  );
}
