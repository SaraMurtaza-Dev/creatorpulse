"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

type Particle = {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  baseAlpha: number;
  alpha: number;
  isDot: boolean;
  disintegrateDelay: number;
};

export function ParticleWordmark() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let animationId = 0;
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: -9999, y: -9999, active: false, radius: 78 };
    const wave = { progress: -0.3 }; // GSAP-controlled left-to-right disintegration wave
    let isDisintegrating = false;

    const buildParticles = () => {
      const rect = wrapper.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(110, Math.floor(Math.min(200, width * 0.165)));

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      // Offscreen rasterization of "creatorpulse."
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      const fontSize = Math.floor(Math.min(width * 0.145, height * 0.82));
      const fontFamily =
        getComputedStyle(document.body).fontFamily || "Inter, system-ui, sans-serif";
      octx.font = `600 ${fontSize}px ${fontFamily}`;
      octx.textBaseline = "middle";
      octx.textAlign = "center";

      const word = "creatorpulse";
      const dot = ".";
      const wordWidth = octx.measureText(word).width;
      const dotWidth = octx.measureText(dot).width;
      const totalWidth = wordWidth + dotWidth;
      const startX = (width - totalWidth) / 2;
      const centerY = height / 2 + fontSize * 0.04;

      // Draw main word in white
      octx.textAlign = "left";
      octx.fillStyle = "#FFFFFF";
      octx.fillText(word, startX, centerY);

      // Draw signature dusty-rose period in distinct red-ish channel to tag it
      const dotStartX = startX + wordWidth - fontSize * 0.03;
      octx.fillStyle = "#1E37CC";
      octx.fillText(dot, dotStartX, centerY);

      const img = octx.getImageData(0, 0, width, height).data;
      const step = width < 640 ? 3 : 4;
      const nextParticles: Particle[] = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const i = (y * width + x) * 4;
          const a = img[i + 3];
          if (a > 90) {
            const isDot = img[i] < 100 && img[i + 2] > 150;
            const normX = (x - startX) / Math.max(totalWidth, 1);
            nextParticles.push({
              homeX: x,
              homeY: y,
              x,
              y,
              vx: 0,
              vy: 0,
              size: isDot ? (width < 640 ? 1.8 : 2.2) : (width < 640 ? 1.45 : 1.85),
              color: isDot
                ? "#4B67F5"
                : Math.random() < 0.16
                ? "#93A8FF"
                : "#F3F0E6",
              baseAlpha: isDot ? 0.95 : 0.24 + Math.random() * 0.14,
              alpha: isDot ? 0.95 : 0.28,
              isDot,
              disintegrateDelay: Math.max(0, Math.min(1, normX)),
            });
          }
        }
      }

      particles = nextParticles;
    };

    const triggerDisintegrationWave = () => {
      if (isDisintegrating) return;
      isDisintegrating = true;
      wave.progress = -0.15;

      gsap.to(wave, {
        progress: 1.35,
        duration: 2.1,
        ease: "power2.inOut",
        onComplete: () => {
          isDisintegrating = false;
          wave.progress = -0.3;
        },
      });
    };

    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 1. GSAP Left-to-Right Disintegration Wave Impulse
        if (isDisintegrating) {
          const distFromWave = wave.progress - p.disintegrateDelay;
          if (distFromWave > 0 && distFromWave < 0.24) {
            const burst = (1 - distFromWave / 0.24) * 1.45;
            p.vx += (Math.random() - 0.25) * 2.2 * burst;
            p.vy -= (0.9 + Math.random() * 1.8) * burst;
          }
        }

        // 2. Interactive Cursor Disintegration Repulsion
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          const r = mouse.radius;
          if (distSq < r * r && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / r) * 5.2;
            const angle = Math.atan2(dy, dx);
            p.vx += Math.cos(angle) * force + (Math.random() - 0.5) * 1.4;
            p.vy += Math.sin(angle) * force - 0.9;
          }
        }

        // 3. Spring Return + Smooth Friction
        const homeDx = p.homeX - p.x;
        const homeDy = p.homeY - p.y;
        p.vx += homeDx * 0.055;
        p.vy += homeDy * 0.055;
        p.vx *= 0.84;
        p.vy *= 0.84;

        p.x += p.vx;
        p.y += p.vy;

        // Glow brighter & turn warm rose when disintegrated away from home
        const displacement = Math.hypot(p.x - p.homeX, p.y - p.homeY);
        const energy = Math.min(1, displacement / 48);
        const alpha = Math.min(1, p.baseAlpha + energy * 0.72);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = energy > 0.22 && !p.isDot ? "#93A8FF" : p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + energy * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animationId = window.requestAnimationFrame(render);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };

    const onPointerLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const onClick = () => {
      triggerDisintegrationWave();
    };

    buildParticles();
    render();

    // Auto-play a gentle disintegration wave once when the footer scrolls into view
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => triggerDisintegrationWave(), 250);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(wrapper);

    const resizeObserver = new ResizeObserver(() => {
      buildParticles();
    });
    resizeObserver.observe(wrapper);

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);

    return () => {
      window.cancelAnimationFrame(animationId);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
      gsap.killTweensOf(wave);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative w-full pt-2 pb-4 select-none flex flex-col items-center"
    >
      <canvas
        ref={canvasRef}
        aria-label="creatorpulse. interactive particle wordmark"
        className="block w-full cursor-pointer touch-none"
      />
     
    </div>
  );
}
