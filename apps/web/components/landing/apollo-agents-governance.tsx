"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Users,
  Lock,
  CheckCircle2,
  MailCheck,
  FlaskConical,
  FileSearch,
  Gauge,
  FileDown,
} from "lucide-react";

const AGENT_ITEMS = [
  {
    title: "Creator Discovery",
    body: "Filters 2,100+ YouTube, Instagram, and TikTok profiles in under 2ms and enriches live YouTube channel stats & recent videos on demand.",
    status: "Live YouTube Sync · 1.8 ms",
  },
  {
    title: "Brand-Fit Scoring",
    body: "Audits recent creator uploads against your campaign brief to output a 0–100% score, authenticity check, pros, and honest watch-outs.",
    status: "GPT-4o-mini + Rubric Fallback",
  },
  {
    title: "Sequence Creation",
    body: "Drafts personalized 3-step cold emails (Initial Pitch, Value Follow-Up, Final Bump) staged in Pending Approval with 1-click unsubscribe.",
    status: "Human-in-the-Loop Gate Active",
  },
  {
    title: "Reply Triage & CRM",
    body: "Classifies incoming creator replies by intent (Interested, Rate Inquiry, Not Interested, Out of Office) and updates your 6-stage CRM automatically.",
    status: "6-Stage Pipeline Synced",
  },
];

const GOVERNANCE_BADGES = [
  {
    code: "RBAC",
    label: "Role-Based Access",
    detail: "Admin & Campaign Manager permissions",
    icon: Users,
  },
  {
    code: "AES",
    label: "Fernet Encryption",
    detail: "API keys encrypted at rest in Postgres",
    icon: Lock,
  },
  {
    code: "HITL",
    label: "Human Approval Gate",
    detail: "Every email staged before launch",
    icon: CheckCircle2,
  },
  {
    code: "NFR-08",
    label: "1-Click Unsubscribe",
    detail: "List-Unsubscribe headers on all sends",
    icon: MailCheck,
  },
  {
    code: "SAFE",
    label: "Sandbox Mode",
    detail: "Zero-risk testing without live emails",
    icon: FlaskConical,
  },
  {
    code: "AUDIT",
    label: "Immutable Audit Logs",
    detail: "Full history of auth, imports & sends",
    icon: FileSearch,
  },
  {
    code: "NFR-01",
    label: "Sub-Second Search",
    detail: "1.8 ms median across 2,100+ profiles",
    icon: Gauge,
  },
  {
    code: "EXPORT",
    label: "Executive Exports",
    detail: "1-click CSV & PDF funnel summaries",
    icon: FileDown,
  },
];

const ROLE_CARDS = [
  {
    role: "CAMPAIGN MANAGER",
    name: "Discovery & Outreach",
    detail: "Filter creators, assign briefs, and approve 3-step pitches",
    tag: "FR-04 → FR-09",
  },
  {
    role: "SYSTEM ADMIN",
    name: "Governance & Keys",
    detail: "Manage RBAC users, encrypted API keys, CSV imports & audit logs",
    tag: "FR-01 → FR-03",
  },
  {
    role: "INBOX & TRIAGE",
    name: "Autonomous Replies",
    detail: "Classify sentiment, flag manual reviews, and track 6 CRM stages",
    tag: "FR-10",
  },
  {
    role: "EXECUTIVE ANALYTICS",
    name: "Boardroom Reports",
    detail: "Real-time funnel conversion charts with 1-click CSV & PDF export",
    tag: "FR-11",
  },
];

export function ApolloAgentsGovernance() {
  const router = useRouter();
  const [openIdx, setOpenIdx] = useState<number>(0);
  const [ctaEmail, setCtaEmail] = useState("");
  const globeCanvasRef = useRef<HTMLCanvasElement>(null);
  const globeWrapRef = useRef<HTMLDivElement>(null);
  const pulseImpulseRef = useRef<number>(0);

  // Trigger a kinetic burst on the 3D particle globe whenever the active agent changes
  useEffect(() => {
    pulseImpulseRef.current = 1;
  }, [openIdx]);

  // 60fps 3D Fibonacci Particle Globe + Meridian Pulse Wave in Royal Cobalt & Midnight Navy
  useEffect(() => {
    const canvas = globeCanvasRef.current;
    const wrap = globeWrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let size = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      size = Math.min(rect.width || 380, 400);
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Generate 240 evenly distributed points on a unit Fibonacci sphere
    const count = 240;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const basePoints = Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        highlight: i % 11 === 0,
      };
    });

    let rotY = 0;
    let rotX = 0.28;
    let targetRotX = 0.28;
    let speedY = 0.0055;
    let wavePhase = 0;

    const onMove = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRotX = 0.28 + ny * 0.85;
      speedY = 0.0055 + nx * 0.022;
    };
    const onLeave = () => {
      targetRotX = 0.28;
      speedY = 0.0055;
    };

    wrap.addEventListener("mousemove", onMove);
    wrap.addEventListener("mouseleave", onLeave);

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const R = size * 0.37;

      // Decay kinetic burst when switching accordion items
      pulseImpulseRef.current *= 0.94;
      const burst = pulseImpulseRef.current;

      rotY += speedY + burst * 0.04;
      rotX += (targetRotX - rotX) * 0.08;
      wavePhase += 0.032 + burst * 0.04;

      // Soft ambient cobalt halo behind the 3D globe
      const halo = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, R * 1.25);
      halo.addColorStop(0, "rgba(30, 55, 204, 0.14)");
      halo.addColorStop(0.6, "rgba(147, 168, 255, 0.08)");
      halo.addColorStop(1, "rgba(253, 252, 248, 0)");
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      // Subtle architectural outer ring
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.12, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(30, 55, 204, 0.14)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Project all 3D points
      const projected = basePoints.map((p) => {
        const wave = Math.sin(p.y * 4.5 - wavePhase);
        const expand = 1 + (wave > 0.65 ? (wave - 0.65) * 0.12 : 0) + burst * 0.08;

        // Rotate Y then X
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const scale = 3.2 / (3.2 - z2);
        return {
          sx: cx + x1 * R * expand * scale,
          sy: cy + y2 * R * expand * scale,
          z: z2,
          scale,
          wave,
          highlight: p.highlight,
        };
      });

      // Depth-sort back to front
      projected.sort((a, b) => a.z - b.z);

      // Draw crisp synaptic chords between front highlight nodes
      const frontHighlights = projected.filter((p) => p.highlight && p.z > -0.1);
      for (let i = 0; i < frontHighlights.length; i++) {
        const a = frontHighlights[i];
        for (let j = i + 1; j < frontHighlights.length; j++) {
          const b = frontHighlights[j];
          const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (d < size * 0.28) {
            const alpha = (1 - d / (size * 0.28)) * 0.32;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.strokeStyle = `rgba(30, 55, 204, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Render 3D points with depth opacity and Royal Cobalt pulse wave
      projected.forEach((p) => {
        const depthAlpha = Math.max(0.12, Math.min(1, (p.z + 1.15) / 2.05));
        const inWave = p.wave > 0.65;
        const dotR = (p.highlight ? 3.2 : 1.9) * p.scale * (inWave ? 1.25 : 1);

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, dotR, 0, Math.PI * 2);

        if (inWave || p.highlight) {
          ctx.fillStyle = `rgba(30, 55, 204, ${depthAlpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(12, 19, 46, ${(depthAlpha * 0.72).toFixed(3)})`;
        }
        ctx.fill();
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

  const handleCtaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = ctaEmail.trim();
    router.push(cleaned ? `/signup?email=${encodeURIComponent(cleaned)}` : "/signup");
  };

  return (
    <div className="bg-[#FDFCF8]">
      {/* SECTION A: Agents that work your pipeline 24/7 + Luminous Cobalt Orb */}
      <section id="agents" className="scroll-mt-16 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid items-center gap-12 lg:grid-cols-12">
          {/* Left Accordion */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#4A5268]">
                CreatorPulse AI Agents
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.08] text-[#0C132E]">
                Agents that work your pipeline 24/7
              </h2>
            </div>

            <div className="divide-y divide-[#E5E0D2] border-y border-[#E5E0D2]">
              {AGENT_ITEMS.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div key={item.title} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(idx)}
                      className="flex w-full items-center justify-between text-left cursor-pointer"
                    >
                      <span
                        className={`text-sm sm:text-base transition-colors ${isOpen ? "font-semibold text-[#1E37CC]" : "font-medium text-[#0C132E]"
                          }`}
                      >
                        {item.title}
                      </span>
                      {isOpen ? (
                        <Minus className="h-4 w-4 text-[#1E37CC]" />
                      ) : (
                        <Plus className="h-4 w-4 text-[#4A5268]" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#4A5268] pr-6">
                        {item.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C132E] hover:text-[#1E37CC] transition-colors"
            >
              <span>Explore CreatorPulse agents</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Right Interactive 60fps 3D Fibonacci Particle Globe */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div
              ref={globeWrapRef}
              className="relative flex items-center justify-center w-full max-w-[400px] aspect-square cursor-grab active:cursor-grabbing"
            >
              <canvas ref={globeCanvasRef} className="block" />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: Enterprise Governance + 8 Compliance Badges */}
      <section
        id="governance"
        className="scroll-mt-16 py-20 sm:py-24 border-t border-[#EAE6DA]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#4A5268]">
                Built for Governance
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.06] text-[#0C132E]">
                Don&apos;t change your workflow. Just add CreatorPulse.
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-[#4A5268] max-w-sm">
                CreatorPulse is transparent by design — encrypted credentials, strict role access,
                and human approval before any creator receives an email.
              </p>
              <div className="pt-1">
                <Link
                  href="/signup"
                  className="inline-flex items-center rounded-lg border border-[#0C132E] px-4 py-2 text-xs font-medium text-[#0C132E] hover:bg-[#0C132E] hover:text-white transition-colors"
                >
                  Explore Governance &amp; Security
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E5E0D2] border-y border-[#E5E0D2]">
              {[
                {
                  title: "Stay in control",
                  body: "Role-Based Access Control (Admin vs. Campaign Manager), active/deactivated account guards, and human-in-the-loop approval gates.",
                },
                {
                  title: "Stay secure",
                  body: "Fernet symmetric encryption at rest for YouTube, OpenAI, and SMTP keys, bcrypt password hashing, and SSRF-safe web parsing.",
                },
                {
                  title: "Stay compliant",
                  body: "Built-in 1-click unsubscribe links & List-Unsubscribe headers on every sequence, Sandbox Mode testing, and immutable audit logs.",
                },
              ].map((row) => (
                <div key={row.title} className="py-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#0C132E]">{row.title}</h3>
                    <ShieldCheck className="h-4 w-4 text-[#1E37CC]" />
                  </div>
                  <p className="text-xs leading-relaxed text-[#4A5268]">{row.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Architectural 4x2 Hover-Illuminated Compliance Matrix */}
          <div className="rounded-2xl border border-[#DFD9C9] bg-[#DFD9C9] overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px shadow-[0_12px_36px_-24px_rgba(12,19,46,0.14)]">
            {GOVERNANCE_BADGES.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.code}
                  className="group relative bg-[#FAF8F2] hover:bg-white p-5 transition-colors duration-200 flex flex-col justify-between gap-4"
                >
                  {/* Sliding Royal Cobalt Top Accent Bar on Hover */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-[#1E37CC] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8ECFA] text-[#1E37CC] transition-colors duration-200 group-hover:bg-[#1E37CC] group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A5268] bg-[#F3F0E6] border border-[#E5E0D2] px-2 py-0.5 rounded-md group-hover:border-[#1E37CC]/30 group-hover:text-[#1E37CC] transition-colors">
                      {b.code}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-[#0C132E] tracking-tight">
                      {b.label}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#4A5268]">
                      {b.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION C: Big Metric + 4 Workspace Role Cards */}
      <section className="py-20 sm:py-24 border-t border-[#EAE6DA]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-sm space-y-2">
              <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.1] text-[#0C132E]">
                Built for high-velocity creator teams
              </h2>
              <p className="text-xs leading-relaxed text-[#4A5268]">
                Benchmarked for sub-second discovery across thousands of indexed profiles and 10+
                concurrent campaign managers.
              </p>
            </div>
            <p className="font-serif text-6xl sm:text-8xl font-normal tracking-[-0.04em] leading-none text-[#0C132E] tabular-nums">
              2,100<span className="text-[#1E37CC]">+</span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_CARDS.map((card) => (
              <div
                key={card.role}
                className="rounded-xl border border-[#E5E0D2] bg-[#FAF8F2] p-5 flex flex-col justify-between gap-6"
              >
                <div className="space-y-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E37CC]">
                    {card.role}
                  </p>
                  <h3 className="text-base font-semibold text-[#0C132E]">{card.name}</h3>
                  <p className="text-xs leading-relaxed text-[#4A5268]">{card.detail}</p>
                </div>
                <p className="font-mono text-[11px] font-semibold text-[#0C132E]/60 pt-3 border-t border-[#E5E0D2]">
                  {card.tag}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION D: Luminous Royal Cobalt & Periwinkle Mesh CTA Banner (replaces Apollo yellow banner) */}
      <section className="px-3 sm:px-5 lg:px-6 pb-10">
        <div
          className="mx-auto max-w-6xl rounded-3xl overflow-hidden p-8 sm:p-14 text-white shadow-xl border border-[#1E37CC]/20"
          style={{
            background:
              "radial-gradient(circle at 82% 24%, #8FA6FF 0%, #3B5BFF 38%, #1E37CC 68%, #0C132E 100%)",
          }}
        >
          <div className="max-w-lg space-y-5">
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.06] text-white">
              It&apos;s time to run creator outreach like a system, not a set of tools
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-white/80">
              Finally, everything your team needs to discover, score, approve, and partner with
              creators — connected. Ready to get started?
            </p>

            <form onSubmit={handleCtaSubmit} className="space-y-2.5 max-w-md pt-1">
              <input
                type="email"
                value={ctaEmail}
                onChange={(e) => setCtaEmail(e.target.value)}
                placeholder="Enter work email"
                aria-label="Work email"
                className="h-11 w-full rounded-lg bg-white px-4 text-sm text-[#0C132E] placeholder:text-[#4A5268]/65 focus:outline-none focus:ring-2 focus:ring-white/60"
              />
              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-[#0C132E] text-sm font-semibold text-white transition-colors hover:bg-[#141E46] cursor-pointer"
              >
                Get started for free
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
