"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  Search,
  Sparkles,
  Mail,
  ShieldCheck,
  BarChart3,
  CheckCircle2,
  ArrowUpRight,
  Pause,
  Play,
  Youtube,
  Instagram,
  Music2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FeatureItem {
  id: string;
  num: string;
  title: string;
  tagline: string;
  description: string;
  metric: string;
  metricLabel: string;
  icon: typeof Search;
}

const FEATURES: FeatureItem[] = [
  {
    id: "search",
    num: "01",
    title: "Multi-Platform Discovery",
    tagline: "Sub-second indexed filtering",
    description:
      "Search thousands of YouTube, Instagram, and TikTok creators by niche, country, followers, and engagement rate in milliseconds.",
    metric: "1.8 ms",
    metricLabel: "median query",
    icon: Search,
  },
  {
    id: "scoring",
    num: "02",
    title: "AI Brand-Fit Scoring",
    tagline: "Grounded in real videos",
    description:
      "Every creator gets a transparent 0–100% Brand-Fit score backed by recent video titles, audience authenticity, pros, and watch-outs.",
    metric: "94%",
    metricLabel: "match confidence",
    icon: Sparkles,
  },
  {
    id: "sequences",
    num: "03",
    title: "Personal 3-Step Sequences",
    tagline: "Zero generic templates",
    description:
      "Generate a tailored Initial Pitch, Value Follow-Up, and Final Bump referencing each creator's latest content and your campaign offer.",
    metric: "3 steps",
    metricLabel: "auto-personalized",
    icon: Mail,
  },
  {
    id: "approval",
    num: "04",
    title: "Human-in-the-Loop Control",
    tagline: "Nothing sends without you",
    description:
      "Edit, regenerate, pause, or approve every staged email before launch — with Sandbox Mode and 1-click unsubscribe built in.",
    metric: "100%",
    metricLabel: "human approved",
    icon: ShieldCheck,
  },
  {
    id: "triage",
    num: "05",
    title: "Autonomous Triage & Funnel",
    tagline: "Inbox to boardroom reports",
    description:
      "AI classifies incoming replies by intent, advances creators through your 6-stage CRM, and exports executive CSV & PDF reports.",
    metric: "6 stages",
    metricLabel: "live CRM sync",
    icon: BarChart3,
  },
];

const AUTOPLAY_MS = 5500;

export function FeaturesSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<"YouTube" | "Instagram" | "TikTok">("YouTube");
  const [approvedDemo, setApprovedDemo] = useState(true);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardTiltRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const activeFeature = FEATURES[activeIdx];

  // Autoplay progress bar driven by GSAP
  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;

    gsap.killTweensOf(bar);
    if (isPaused) {
      gsap.set(bar, { scaleX: 1, transformOrigin: "left center" });
      return;
    }

    const tween = gsap.fromTo(
      bar,
      { scaleX: 0, transformOrigin: "left center" },
      {
        scaleX: 1,
        duration: AUTOPLAY_MS / 1000,
        ease: "none",
        onComplete: () => {
          setActiveIdx((prev) => (prev + 1) % FEATURES.length);
        },
      }
    );

    return () => {
      tween.kill();
    };
  }, [activeIdx, isPaused]);

  // Choreographed GSAP transition whenever the active feature changes
  useEffect(() => {
    if (!stageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".stage-reveal",
        { y: 24, opacity: 0, filter: "blur(6px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.65,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "filter",
        }
      );

      // Animate radial ring if present
      const ring = stageRef.current?.querySelector<SVGCircleElement>(".stage-score-ring");
      if (ring) {
        const len = 2 * Math.PI * 44;
        gsap.fromTo(
          ring,
          { strokeDashoffset: len },
          { strokeDashoffset: len * 0.06, duration: 1.1, ease: "power3.out" }
        );
      }

      // Animate score counter if present
      const counter = stageRef.current?.querySelector<HTMLElement>(".stage-score-num");
      if (counter) {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: 94,
          duration: 1.0,
          ease: "power3.out",
          onUpdate: () => {
            counter.textContent = `${Math.round(obj.val)}%`;
          },
        });
      }

      // Animate funnel bars if present
      const bars = stageRef.current?.querySelectorAll(".stage-funnel-bar");
      if (bars && bars.length > 0) {
        gsap.fromTo(
          bars,
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.85, stagger: 0.1, ease: "power3.out" }
        );
      }
    }, stageRef);

    return () => ctx.revert();
  }, [activeIdx, selectedPlatform]);

  // Subtle 3D magnetic tilt on the right-hand cinema stage
  useEffect(() => {
    const el = cardTiltRef.current;
    if (!el) return;

    const rotX = gsap.quickTo(el, "rotateX", { duration: 0.6, ease: "power3.out" });
    const rotY = gsap.quickTo(el, "rotateY", { duration: 0.6, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      rotY(x * 7);
      rotX(y * -7);
    };

    const onLeave = () => {
      rotX(0);
      rotY(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const ringLen = 2 * Math.PI * 44;

  const platformRows: Record<
    "YouTube" | "Instagram" | "TikTok",
    Array<{ name: string; handle: string; subs: string; er: string; fit: number }>
  > = {
    YouTube: [
      { name: "Maya Lin Skin", handle: "@mayalinskin", subs: "148K", er: "6.4%", fit: 95 },
      { name: "Dr. Amir Derm", handle: "@dramirderm", subs: "312K", er: "5.8%", fit: 92 },
      { name: "Clean Routine Co", handle: "@cleanroutine", subs: "84K", er: "7.1%", fit: 89 },
    ],
    Instagram: [
      { name: "Sana Glow Lab", handle: "@sanaglowlab", subs: "92K", er: "5.9%", fit: 94 },
      { name: "Minimal Vanity", handle: "@minimalvanity", subs: "64K", er: "6.8%", fit: 91 },
      { name: "Everyday SPF", handle: "@everydayspf", subs: "115K", er: "5.2%", fit: 88 },
    ],
    TikTok: [
      { name: "Barrier Fixer", handle: "@barrierfixer", subs: "210K", er: "8.3%", fit: 96 },
      { name: "Dewy Morning", handle: "@dewymorning", subs: "76K", er: "7.4%", fit: 90 },
      { name: "Derm Debunks", handle: "@dermdebunks", subs: "185K", er: "6.1%", fit: 87 },
    ],
  };

  return (
    <section
      id="features"
      className="relative scroll-mt-16 bg-[#F3F0E6] py-20 sm:py-28 border-t border-stone-300/60 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Subtle architectural framing lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-6xl border-x border-stone-300/40"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-stone-300/70">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-300/80 bg-white px-3.5 py-1 text-xs font-medium text-[#0C132E] shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E37CC]" />
              Interactive Capabilities
            </span>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.038em] leading-[1.06] text-[#0C132E]">
              Five precision tools,{" "}
              <span className="text-[#1E37CC]">one calm stage.</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="inline-flex items-center gap-2 rounded-full border border-stone-300/80 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0C132E] hover:border-[#1E37CC]/40 transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3 h-3 text-[#1E37CC]" /> : <Pause className="w-3 h-3 text-[#1E37CC]" />}
              {isPaused ? "Resume Tour" : "Auto-Touring"}
            </button>
            <span className="font-mono text-xs text-stone-500 tabular-nums">
              {activeFeature.num} / 0{FEATURES.length}
            </span>
          </div>
        </div>

        {/* Interactive Split-Stage Layout */}
        <div className="mt-10 grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT: Editorial Interactive Feature Rail */}
          <div className="lg:col-span-5 divide-y divide-stone-300/70 border-b border-stone-300/70">
            {FEATURES.map((item, idx) => {
              const isActive = idx === activeIdx;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "group relative w-full text-left py-5 px-4 transition-all duration-300 cursor-pointer rounded-2xl",
                    isActive
                      ? "bg-white shadow-[0_14px_40px_-24px_rgba(12,19,46,0.22)] my-1.5"
                      : "hover:bg-white/50"
                  )}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={cn(
                        "font-mono text-xs font-semibold pt-1 transition-colors",
                        isActive ? "text-[#1E37CC]" : "text-stone-400 group-hover:text-stone-600"
                      )}
                    >
                      {item.num}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={cn(
                            "text-base sm:text-lg tracking-[-0.02em] transition-colors",
                            isActive
                              ? "font-semibold text-[#0C132E]"
                              : "font-medium text-stone-600 group-hover:text-[#0C132E]"
                          )}
                        >
                          {item.title}
                        </h3>
                        <Icon
                          className={cn(
                            "w-4 h-4 shrink-0 transition-all duration-300",
                            isActive
                              ? "text-[#1E37CC] scale-110"
                              : "text-stone-400 group-hover:text-[#1E37CC]"
                          )}
                        />
                      </div>

                      <p className="text-xs font-medium text-[#1E37CC]/80 mt-0.5">
                        {item.tagline}
                      </p>

                      {isActive && (
                        <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* GSAP Live Autoplay Progress Bar on Active Row */}
                  {isActive && (
                    <div className="mt-4 h-[2px] w-full bg-stone-200/80 rounded-full overflow-hidden">
                      <div
                        ref={progressBarRef}
                        className="h-full w-full bg-[#1E37CC] rounded-full"
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* RIGHT: Sticky 3D-Tilt Midnight Navy Cinema Stage */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 [perspective:1200px]">
            <div
              ref={cardTiltRef}
              className="relative rounded-[32px] bg-[#0C132E] text-white p-6 sm:p-8 min-h-[470px] flex flex-col justify-between overflow-hidden shadow-[0_32px_90px_-30px_rgba(12,19,46,0.65)] border border-white/10 [transform-style:preserve-3d]"
            >
              {/* Luminous Cobalt Ambient Aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#1E37CC]/35 blur-[90px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#3B5BFF]/20 blur-[90px]"
              />
              {/* Subtle grid overlay inside stage */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:36px_36px]"
              />

              {/* Stage Top Chrome */}
              <div className="relative flex items-center justify-between gap-3 pb-5 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#1E37CC]/40 border border-[#3B5BFF]/40 text-[#B8C7FF]">
                    <activeFeature.icon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-[#93A8FF]">
                      Module {activeFeature.num}
                    </p>
                    <p className="text-sm font-semibold text-white leading-tight">
                      {activeFeature.title}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-mono text-lg font-bold text-white leading-none tabular-nums">
                    {activeFeature.metric}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{activeFeature.metricLabel}</p>
                </div>
              </div>

              {/* Dynamic GSAP Scene Body */}
              <div ref={stageRef} className="relative flex-1 py-6 flex flex-col justify-center">
                {/* SCENE 01: Multi-Platform Search */}
                {activeIdx === 0 && (
                  <div className="space-y-4">
                    <div className="stage-reveal flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1 rounded-full bg-white/10 p-1 border border-white/10">
                        {(["YouTube", "Instagram", "TikTok"] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setSelectedPlatform(p)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                              selectedPlatform === p
                                ? "bg-[#1E37CC] text-white shadow-sm"
                                : "text-slate-300 hover:text-white"
                            )}
                          >
                            {p === "YouTube" && <Youtube className="w-3.5 h-3.5" />}
                            {p === "Instagram" && <Instagram className="w-3.5 h-3.5" />}
                            {p === "TikTok" && <Music2 className="w-3.5 h-3.5" />}
                            {p}
                          </button>
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-[#93A8FF] bg-[#1E37CC]/25 px-2.5 py-1 rounded-full border border-[#3B5BFF]/30">
                        2,100+ indexed • 1.8 ms
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {platformRows[selectedPlatform].map((c) => (
                        <div
                          key={c.handle}
                          className="stage-reveal flex items-center justify-between gap-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 px-4 py-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{c.name}</p>
                            <p className="text-xs text-slate-400 font-mono truncate">{c.handle}</p>
                          </div>
                          <div className="flex items-center gap-4 shrink-0 text-xs">
                            <div className="text-right">
                              <p className="font-semibold text-white tabular-nums">{c.subs}</p>
                              <p className="text-[10px] text-slate-400">followers</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-[#93A8FF] tabular-nums">{c.er}</p>
                              <p className="text-[10px] text-slate-400">ER %</p>
                            </div>
                            <span className="rounded-full bg-[#1E37CC] px-2.5 py-1 font-mono text-[11px] font-semibold text-white tabular-nums">
                              {c.fit}% fit
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SCENE 02: AI Brand-Fit Scoring */}
                {activeIdx === 1 && (
                  <div className="space-y-5">
                    <div className="stage-reveal flex flex-col sm:flex-row items-center gap-6 rounded-2xl bg-white/[0.06] border border-white/10 p-5">
                      <div className="relative h-28 w-28 shrink-0">
                        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 104 104">
                          <circle
                            cx="52"
                            cy="52"
                            r={44}
                            fill="none"
                            stroke="rgba(255,255,255,0.12)"
                            strokeWidth="7"
                          />
                          <circle
                            className="stage-score-ring"
                            cx="52"
                            cy="52"
                            r={44}
                            fill="none"
                            stroke="#4C6BFF"
                            strokeWidth="7"
                            strokeLinecap="round"
                            strokeDasharray={ringLen}
                            strokeDashoffset={ringLen * 0.06}
                          />
                        </svg>
                        <span className="stage-score-num absolute inset-0 flex items-center justify-center text-2xl font-bold text-white tabular-nums">
                          94%
                        </span>
                      </div>

                      <div className="space-y-2 text-center sm:text-left">
                        <span className="inline-block rounded-full bg-[#1E37CC]/40 border border-[#4C6BFF]/40 px-2.5 py-0.5 text-[11px] font-medium text-[#C5D2FF]">
                          Strong Match • High Authenticity
                        </span>
                        <h4 className="text-lg font-semibold text-white">
                          @mayalinskin × Winter Barrier Serum
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Audited last 8 YouTube uploads: 6.4% organic engagement with zero spike anomalies.
                        </p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="stage-reveal rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-2">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-[#93A8FF]">
                          Strengths
                        </p>
                        <ul className="space-y-1.5 text-xs text-slate-200">
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#5D7BFF] shrink-0" />
                            Deep ingredient breakdowns
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#5D7BFF] shrink-0" />
                            Consistent 6%+ comment depth
                          </li>
                        </ul>
                      </div>
                      <div className="stage-reveal rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-2">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-amber-300/90">
                          Watch-Outs
                        </p>
                        <ul className="space-y-1.5 text-xs text-slate-200">
                          <li className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shrink-0" />
                            Lead time ~10 days before shoots
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shrink-0" />
                            Prefers product trial before quote
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* SCENE 03: Personal 3-Step Sequences */}
                {activeIdx === 2 && (
                  <div className="space-y-3">
                    {[
                      {
                        step: "Step 1 • Day 1",
                        label: "Initial Pitch",
                        subject: "Loved your ceramide barrier breakdown — quick winter collab?",
                        snippet:
                          "Saw your latest YouTube test on winter redness — our squalane serum sinks in under 30s...",
                        active: true,
                      },
                      {
                        step: "Step 2 • Day 4",
                        label: "Value Follow-Up",
                        subject: "Full-size PR kit + PKR 45k flat fee for 1 honest test",
                        snippet:
                          "Happy to ship the full-size kit first with zero obligation so you can test the finish...",
                        active: false,
                      },
                      {
                        step: "Step 3 • Day 7",
                        label: "Friendly Bump",
                        subject: "Should I close the loop for Q1?",
                        snippet:
                          "No rush at all — just let me know if you'd like to hold a slot before our winter drop...",
                        active: false,
                      },
                    ].map((email) => (
                      <div
                        key={email.step}
                        className={cn(
                          "stage-reveal rounded-2xl border p-4 transition-all",
                          email.active
                            ? "bg-white/[0.1] border-[#4C6BFF]/60 shadow-lg"
                            : "bg-white/[0.04] border-white/10"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[11px] font-mono text-[#93A8FF]">{email.step}</span>
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-medium text-slate-200">
                            {email.label}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-white">{email.subject}</p>
                        <p className="text-xs text-slate-300 mt-1 line-clamp-1">{email.snippet}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* SCENE 04: Human-in-the-Loop Control */}
                {activeIdx === 3 && (
                  <div className="space-y-4">
                    <div className="stage-reveal rounded-2xl bg-white/[0.07] border border-white/10 p-5 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-mono text-[#93A8FF]">OUTREACH STAGING GATE</p>
                          <h4 className="text-base font-semibold text-white mt-0.5">
                            {approvedDemo ? "Approved & Ready to Dispatch" : "Paused in Draft Queue"}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setApprovedDemo((v) => !v)}
                          className={cn(
                            "rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
                            approvedDemo
                              ? "bg-[#1E37CC] text-white shadow-[0_0_24px_rgba(30,55,204,0.7)]"
                              : "bg-white/15 text-slate-200 hover:bg-white/20"
                          )}
                        >
                          {approvedDemo ? "Approved ✓" : "Click to Approve"}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs">
                        <div className="rounded-xl bg-white/[0.05] p-3">
                          <p className="text-slate-400">Dispatch Mode</p>
                          <p className="font-semibold text-white mt-0.5">Sandbox / Live SMTP</p>
                        </div>
                        <div className="rounded-xl bg-white/[0.05] p-3">
                          <p className="text-slate-400">Compliance Footer</p>
                          <p className="font-semibold text-[#93A8FF] mt-0.5">1-Click Unsubscribe ✓</p>
                        </div>
                      </div>
                    </div>

                    <div className="stage-reveal flex items-center justify-between rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 text-xs text-slate-300">
                      <span>Every launch writes an immutable audit log entry</span>
                      <span className="font-mono text-[#93A8FF]">NFR-08</span>
                    </div>
                  </div>
                )}

                {/* SCENE 05: Autonomous Triage & Funnel */}
                {activeIdx === 4 && (
                  <div className="space-y-4">
                    <div className="stage-reveal rounded-2xl bg-white/[0.07] border border-white/10 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">Incoming Reply • @mayalinskin</span>
                        <span className="rounded-full bg-[#1E37CC] px-2.5 py-0.5 text-[11px] font-medium text-white">
                          Interested • 96%
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 italic">
                        &ldquo;Love the formula — send over the brief and shipping form, I can film next Tuesday!&rdquo;
                      </p>
                    </div>

                    <div className="stage-reveal rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-200">Live Campaign Funnel</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#93A8FF]">
                          CSV &amp; PDF Export <ArrowUpRight className="w-3 h-3" />
                        </span>
                      </div>
                      {[
                        { label: "Contacted", pct: "100%", w: "100%" },
                        { label: "Replied", pct: "42%", w: "58%" },
                        { label: "Negotiating", pct: "26%", w: "38%" },
                        { label: "Onboarded", pct: "18%", w: "24%" },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center gap-3 text-xs">
                          <span className="w-20 text-slate-300">{row.label}</span>
                          <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="stage-funnel-bar h-full rounded-full bg-gradient-to-r from-[#1E37CC] to-[#5E7BFF]"
                              style={{ width: row.w }}
                            />
                          </div>
                          <span className="w-9 text-right font-mono text-white tabular-nums">
                            {row.pct}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Stage Footer Dots */}
              <div className="relative pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span>Hover stage for 3D tilt • Click any module to switch</span>
                <div className="flex items-center gap-1.5">
                  {FEATURES.map((f, i) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-label={`Show ${f.title}`}
                      onClick={() => setActiveIdx(i)}
                      className={cn(
                        "h-1.5 rounded-full transition-all cursor-pointer",
                        i === activeIdx ? "w-6 bg-[#5E7BFF]" : "w-1.5 bg-white/25 hover:bg-white/50"
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
