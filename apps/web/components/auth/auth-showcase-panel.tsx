"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Logo } from "@/components/dashboard/logo";

interface AuthShowcasePanelProps {
  variant: "login" | "signup";
}

const TELEMETRY_PILLS = [
  { label: "AI BRAND-FIT", value: "94% Match · @mayalinskin" },
  { label: "LIVE DISCOVERY", value: "2,100+ Creators · 1.8 ms" },
  { label: "OUTREACH GATE", value: "3-Step Sequence · Approved ✓" },
  { label: "REPLY TRIAGE", value: "Interested → Negotiating" },
];

export function AuthShowcasePanel({ variant }: AuthShowcasePanelProps) {
  const isLogin = variant === "login";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeSignal, setActiveSignal] = useState(0);

  // Cycle live telemetry readout
  useEffect(() => {
    const id = setInterval(() => {
      setActiveSignal((prev) => (prev + 1) % TELEMETRY_PILLS.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  // 60fps Interactive Orbital Pulse Network + Mouse-Magnetic Constellation Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = containerRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: -9999, y: -9999, active: false };

    interface OrbitNode {
      orbitR: number;
      angle: number;
      speed: number;
      size: number;
      color: string;
      eccentricity: number;
      tilt: number;
      x: number;
      y: number;
    }

    const palette = ["#1E37CC", "#4E6BFF", "#8FA6FF", "#F3F0E6"];
    const nodes: OrbitNode[] = Array.from({ length: 34 }, (_, i) => {
      const ring = i % 4;
      return {
        orbitR: 58 + ring * 44 + (i % 3) * 8,
        angle: (i / 34) * Math.PI * 2 + ring * 0.7,
        speed: (0.0022 + (3 - ring) * 0.0009) * (ring % 2 === 0 ? 1 : -1),
        size: i % 5 === 0 ? 4.2 : 2.5,
        color: palette[i % palette.length],
        eccentricity: 0.62 + (ring % 2) * 0.14,
        tilt: ring * 0.22 - 0.3,
        x: 0,
        y: 0,
      };
    });

    interface PulseWave {
      r: number;
      maxR: number;
      alpha: number;
    }
    const waves: PulseWave[] = [
      { r: 24, maxR: 215, alpha: 0.45 },
      { r: 120, maxR: 215, alpha: 0.22 },
    ];

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    wrap.addEventListener("mousemove", onMove);
    wrap.addEventListener("mouseleave", onLeave);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      // 1. Subtle architectural orbital tracks
      [62, 108, 154, 198].forEach((r, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(idx * 0.22 - 0.3);
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * (0.62 + (idx % 2) * 0.14), 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(147, 168, 255, 0.12)";
        ctx.lineWidth = 1;
        ctx.setLineDash(idx % 2 === 0 ? [3, 6] : []);
        ctx.stroke();
        ctx.restore();
      });

      // 2. Expanding Royal Cobalt radar pulse rings
      waves.forEach((w) => {
        w.r += 0.65;
        if (w.r > w.maxR) w.r = 22;
        const progress = (w.r - 22) / (w.maxR - 22);
        const alpha = (1 - progress) * 0.42;

        ctx.beginPath();
        ctx.arc(cx, cy, w.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(78, 107, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // 3. Update & compute orbiting node positions (with smooth mouse attraction)
      nodes.forEach((n) => {
        n.angle += n.speed;
        const rx = Math.cos(n.angle) * n.orbitR;
        const ry = Math.sin(n.angle) * n.orbitR * n.eccentricity;
        const cosT = Math.cos(n.tilt);
        const sinT = Math.sin(n.tilt);

        let x = cx + rx * cosT - ry * sinT;
        let y = cy + rx * sinT + ry * cosT;

        if (mouse.active) {
          const dx = mouse.x - x;
          const dy = mouse.y - y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            const pull = ((130 - dist) / 130) * 18;
            x += (dx / dist) * pull;
            y += (dy / dist) * pull;
          }
        }

        n.x = x;
        n.y = y;
      });

      // 4. Synaptic connection beams between nearby nodes & mouse cursor
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 78) {
            const alpha = (1 - d / 78) * 0.3;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(147, 168, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (mouse.active) {
          const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (dm < 125) {
            const alpha = (1 - dm / 125) * 0.65;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(94, 123, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.stroke();
          }
        }
      }

      // 5. Render glowing creator nodes
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.shadowColor = n.color;
        ctx.shadowBlur = n.size > 3 ? 14 : 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 6. Luminous Central CreatorPulse Core
      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 44);
      coreGlow.addColorStop(0, "rgba(94, 123, 255, 0.95)");
      coreGlow.addColorStop(0.45, "rgba(30, 55, 204, 0.45)");
      coreGlow.addColorStop(1, "rgba(30, 55, 204, 0)");
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fillStyle = coreGlow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#1E37CC";
      ctx.fill();
      ctx.strokeStyle = "rgba(243, 240, 230, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#F3F0E6";
      ctx.fill();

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

  const currentTelemetry = TELEMETRY_PILLS[activeSignal];

  return (
    <div className="hidden lg:flex lg:w-[48%] xl:w-[50%] relative overflow-hidden bg-[#0C132E] text-white flex-col justify-between p-10 xl:p-12 select-none">
      {/* Subtle Cobalt Horizon Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[420px] w-[420px] rounded-full blur-[110px] opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(30,55,204,0.95) 0%, rgba(94,123,255,0.35) 55%, transparent 75%)",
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

        <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/12 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#B8C7FF]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#5E7BFF] animate-pulse" />
          Interactive AI Network
        </span>
      </div>

      {/* CENTER: Editorial Serif Headline + Live 60fps Interactive Orbital Network Canvas */}
      <div className="relative z-10 flex-1 flex flex-col justify-center py-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-2 max-w-md"
        >
          <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#9EB0FF]">
            <Sparkles className="h-3.5 w-3.5" />
            {isLogin ? "Welcome Back" : "Start in Seconds"}
          </p>
          <h2 className="font-serif text-3xl xl:text-[42px] font-normal tracking-[-0.025em] leading-[1.08] text-white">
            {isLogin
              ? "Pick up right where your creator campaigns left off."
              : "Build your creator engine in one calm workspace."}
          </h2>
        </motion.div>

        {/* Interactive Orbital Canvas Stage */}
        <div
          ref={containerRef}
          className="relative mt-4 h-[300px] xl:h-[340px] w-full cursor-crosshair"
        >
          <canvas ref={canvasRef} className="h-full w-full block" />

          {/* Minimal Floating Live Telemetry Readout */}
          <motion.div
            key={currentTelemetry.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0C132E]/85 backdrop-blur-md border border-white/15 px-4 py-1.5 shadow-lg flex items-center gap-2.5"
          >
            <span className="h-2 w-2 rounded-full bg-[#4E6BFF] animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9EB0FF]">
              {currentTelemetry.label}
            </span>
            <span className="text-white/25">·</span>
            <span className="text-xs font-medium text-white">{currentTelemetry.value}</span>
          </motion.div>
        </div>

        <p className="text-center font-mono text-[10.5px] text-slate-400/80 tracking-wide">
          Move your cursor across the network to connect creator signals
        </p>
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
