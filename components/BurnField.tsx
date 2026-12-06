"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#c8ff2e", "#ff3d8f", "#22f7ff", "#8d7cff"];

function alpha(hex: string, opacity: number) {
  const value = Number.parseInt(hex.slice(1), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function wrap(value: number, max: number) {
  return ((value % max) + max) % max;
}

export function BurnField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frameId = 0;
    let tick = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;

    const resize = () => {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const drawOrbit = (x: number, y: number, size: number, rotate: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotate);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(-size / 2, -size / 2, size, size);
      ctx.beginPath();
      ctx.moveTo(-size / 2, 0);
      ctx.lineTo(size / 2, 0);
      ctx.moveTo(0, -size / 2);
      ctx.lineTo(0, size / 2);
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      tick += reducedMotion ? 0 : 1;
      ctx.clearRect(0, 0, width, height);

      const speed = tick * 0.9;
      const railGap = 92;

      ctx.lineWidth = 1;

      for (let i = -4; i < Math.ceil(width / railGap) + 5; i++) {
        const x = i * railGap + wrap(speed, railGap);
        ctx.strokeStyle = alpha(COLORS[i % COLORS.length < 0 ? 0 : i % COLORS.length], 0.13);
        ctx.beginPath();
        ctx.moveTo(x - height * 0.4, 0);
        ctx.lineTo(x + height * 0.16, height);
        ctx.stroke();
      }

      for (let i = 0; i < 28; i++) {
        const lane = (i * 131) % Math.max(height, 1);
        const x = wrap(i * 173 - tick * (1.4 + (i % 4) * 0.35), width + 260) - 130;
        const y = wrap(lane + Math.sin((tick + i * 19) * 0.018) * 34, height + 100) - 50;
        const blockWidth = 34 + (i % 5) * 14;
        const blockHeight = 7 + (i % 3) * 5;
        ctx.strokeStyle = alpha(COLORS[i % COLORS.length], i % 4 === 0 ? 0.34 : 0.2);
        ctx.strokeRect(x, y, blockWidth, blockHeight);
      }

      const centerY = height * 0.52;
      for (let i = 0; i < 16; i++) {
        const phase = (tick * 0.034 + i * 0.72) % (Math.PI * 2);
        const x = (i / 15) * width;
        const barHeight = 28 + Math.abs(Math.sin(phase)) * 96;
        ctx.fillStyle = alpha(i % 2 ? COLORS[1] : COLORS[0], 0.12);
        ctx.fillRect(x, centerY - barHeight / 2, 2, barHeight);
      }

      drawOrbit(width * 0.18, height * 0.21, 96, tick * 0.006, alpha(COLORS[2], 0.28));
      drawOrbit(width * 0.82, height * 0.72, 132, -tick * 0.004, alpha(COLORS[1], 0.22));
      drawOrbit(width * 0.57, height * 0.16, 64, tick * 0.01, alpha(COLORS[0], 0.24));

      const floorY = height - 82;
      ctx.strokeStyle = alpha(COLORS[0], 0.26);
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      for (let x = 0; x <= width; x += 18) {
        const y = floorY + Math.sin((x + tick * 5) * 0.02) * 9;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    const animate = () => {
      draw();
      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    resize();
    animate();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="burn-field-canvas" aria-hidden="true" />;
}
