"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Logo } from "@/components/dashboard/logo";

interface AuthShowcasePanelProps {
  variant: "login" | "signup";
}

export function AuthShowcasePanel({ variant }: AuthShowcasePanelProps) {
  const isLogin = variant === "login";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // 60fps Interactive 3D Kinetic Cobalt & Cream Pulse Wave Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, active: false };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouse.targetX = (e.clientX - rect.left) / Math.max(1, rect.width);
      mouse.targetY = (e.clientY - rect.top) / Math.max(1, rect.height);
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.targetX = 0.5;
      mouse.targetY = 0.5;
      mouse.active = false;
    };

    wrap.addEventListener("mousemove", onMove);
    wrap.addEventListener("mouseleave", onLeave);

    let t = 0;

    // 7 layered silk harmonic ribbons in Royal Cobalt, Periwinkle, and Warm Cream
    const ribbons = [
      { amp: 44, freq: 0.011, speed: 0.018, phase: 0.0, color: "rgba(30, 55, 204, 0.95)", width: 2.6, glow: 18 },
      { amp: 36, freq: 0.014, speed: 0.022, phase: 1.1, color: "rgba(78, 107, 255, 0.85)", width: 2.1, glow: 14 },
      { amp: 52, freq: 0.009, speed: 0.014, phase: 2.3, color: "rgba(147, 168, 255, 0.65)", width: 1.6, glow: 10 },
      { amp: 28, freq: 0.017, speed: 0.025, phase: 3.4, color: "rgba(243, 240, 230, 0.85)", width: 1.4, glow: 8 },
      { amp: 48, freq: 0.012, speed: 0.016, phase: 4.5, color: "rgba(59, 91, 255, 0.55)", width: 1.3, glow: 10 },
      { amp: 32, freq: 0.015, speed: 0.02, phase: 5.2, color: "rgba(184, 199, 255, 0.45)", width: 1.1, glow: 6 },
      { amp: 22, freq: 0.02, speed: 0.028, phase: 0.6, color: "rgba(243, 240, 230, 0.35)", width: 1.0, glow: 4 },
    ];

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      t += 1;

      mouse.x += (mouse.targetX - mouse.x) * 0.07;
      mouse.y += (mouse.targetY - mouse.y) * 0.07;

      const midY = height * 0.5;
      const mousePixelX = mouse.x * width;
      const mouseInfluenceY = (mouse.y - 0.5) * 58;

      // Subtle center horizon line
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.strokeStyle = "rgba(147, 168, 255, 0.09)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw each silky harmonic pulse wave
      ribbons.forEach((r, idx) => {
        ctx.beginPath();
        const step = 4;
        for (let x = 0; x <= width; x += step) {
          const normX = x / width;
          // Smooth bell envelope so waves taper gracefully at left & right edges
          const envelope = Math.sin(normX * Math.PI);
          const distToMouse = Math.abs(x - mousePixelX);
          const localBoost = Math.exp(-(distToMouse * distToMouse) / (2 * 130 * 130));

          const primaryWave =
            Math.sin(x * r.freq + t * r.speed + r.phase) * r.amp * (0.55 + 0.65 * envelope);
          const secondaryWave =
            Math.cos(x * r.freq * 1.9 - t * r.speed * 0.8 + idx) * (r.amp * 0.28) * envelope;
          const cursorLift = localBoost * mouseInfluenceY * (0.45 + idx * 0.1);

          const y = midY + primaryWave + secondaryWave + cursorLift;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.width;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = r.glow;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Luminous traveling light bead riding the top 3 ribbons
        if (idx < 3) {
          const beadX = ((t * (1.8 + idx * 0.6) + idx * 170) % (width + 80)) - 40;
          if (beadX >= 0 && beadX <= width) {
            const normX = beadX / width;
            const envelope = Math.sin(normX * Math.PI);
            const distToMouse = Math.abs(beadX - mousePixelX);
            const localBoost = Math.exp(-(distToMouse * distToMouse) / (2 * 130 * 130));
            const beadY =
              midY +
              Math.sin(beadX * r.freq + t * r.speed + r.phase) * r.amp * (0.55 + 0.65 * envelope) +
              Math.cos(beadX * r.freq * 1.9 - t * r.speed * 0.8 + idx) * (r.amp * 0.28) * envelope +
              localBoost * mouseInfluenceY * (0.45 + idx * 0.1);

            ctx.beginPath();
            ctx.arc(beadX, beadY, idx === 0 ? 4 : 3, 0, Math.PI * 2);
            ctx.fillStyle = "#F3F0E6";
            ctx.shadowColor = "#93A8FF";
            ctx.shadowBlur = 16;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      wrap.removeEventListener("mousemove", onMove);
      wrap.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div className="hidden lg:flex lg:w-[48%] xl:w-[50%] relative overflow-hidden bg-[#0C132E] text-white flex-col justify-between p-10 xl:p-12 select-none">
      {/* Soft Cobalt Ambient Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[520px] rounded-full blur-[120px] opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(30,55,204,0.95) 0%, rgba(94,123,255,0.3) 55%, transparent 80%)",
        }}
      />

      {/* TOP: Minimal Brand Mark + Live Status */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-white/10 border border-white/15 p-1 flex items-center justify-center">
            <Logo className="w-full h-full" />
          </div>
          <span className="font-serif text-xl tracking-[-0.02em] text-white">
            CreatorPulse
          </span>
        </div>


      </div>

      {/* CENTER: Monumental Editorial Headline + Full-Width Interactive Kinetic Pulse Wave */}
      <div className="relative z-10 flex-1 flex flex-col justify-center py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="space-y-3 max-w-md"
        >
          <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#9EB0FF]">
            <Sparkles className="h-3.5 w-3.5" />
            {isLogin ? "Welcome Back" : "Start in Seconds"}
          </p>
          <h2 className="font-serif text-4xl xl:text-[46px] font-normal tracking-[-0.025em] leading-[1.08] text-white">
            {isLogin
              ? "Pick up right where your creator campaigns left off."
              : "Build your creator engine in one calm workspace."}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300/80">
            Sub-second multi-platform discovery, honest Brand-Fit scoring, and personal 3-step
            outreach you approve first.
          </p>
        </motion.div>

        {/* Full-Bleed Interactive Silk Pulse Waveform */}
        <div
          ref={wrapRef}
          className="relative -mx-10 xl:-mx-12 mt-8 h-[220px] xl:h-[250px] cursor-pointer"
        >
          <canvas ref={canvasRef} className="block" />
        </div>
      </div>

      {/* BOTTOM: Clean Editorial Typographic Metric Bar */}
      <div className="relative z-10 pt-5 border-t border-white/10 grid grid-cols-3 gap-6">
        <div>
          <p className="font-serif text-2xl xl:text-3xl text-white leading-none">2,100+</p>
          <p className="text-[11px] text-slate-400 mt-1.5">Indexed Creators</p>
        </div>
        <div>
          <p className="font-serif text-2xl xl:text-3xl text-white leading-none">1.8 ms</p>
          <p className="text-[11px] text-slate-400 mt-1.5">Search Latency</p>
        </div>
        <div>
          <p className="font-serif text-2xl xl:text-3xl text-[#9EB0FF] leading-none">100%</p>
          <p className="text-[11px] text-slate-400 mt-1.5">Human Approved</p>
        </div>
      </div>
    </div>
  );
}
