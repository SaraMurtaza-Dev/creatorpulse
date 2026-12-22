"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  Search,
  Sparkles,
  Mail,
  CheckCircle2,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PLATFORM_STATS = {
  YouTube: { count: "1,240", label: "YouTube channels", eng: "6.2% avg eng", speed: "0.14s" },
  Instagram: { count: "580", label: "Instagram creators", eng: "5.4% avg eng", speed: "0.12s" },
  TikTok: { count: "490", label: "TikTok creators", eng: "4.9% avg eng", speed: "0.11s" },
} as const;

type PlatformKey = keyof typeof PLATFORM_STATS;

export function FeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);

  const [platform, setPlatform] = useState<PlatformKey>("YouTube");
  const [approved, setApproved] = useState<boolean>(true);

  const stat = PLATFORM_STATS[platform];
  const ringRadius = 42;
  const ringLen = 2 * Math.PI * ringRadius;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            el.querySelectorAll(".bento-tile"),
            { y: 22 },
            { y: 0, duration: 0.65, stagger: 0.07, ease: "power3.out", clearProps: "transform" }
          );
          if (ringRef.current) {
            gsap.fromTo(
              ringRef.current,
              { strokeDashoffset: ringLen },
              { strokeDashoffset: ringLen * 0.06, duration: 1.15, ease: "power3.out" }
            );
          }
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ringLen]);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative bg-white py-24 sm:py-28 border-t border-stone-200/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Crisp Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-[#F3F0E6] px-3.5 py-1 text-xs font-medium text-stone-700">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E37CC]" />
              Features
            </span>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.038em] leading-[1.06] text-[#0C132E]">
              Everything you need to run creator campaigns calmly.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-stone-500 max-w-xs">
            Built with restraint — fast search, honest AI scores, and personal outreach you
            approve in one click.
          </p>
        </div>

        {/* Award-Winning Asymmetric 12-Col Bento Grid */}
        <div className="mt-14 grid gap-5 lg:grid-cols-12">
          {/* CARD 1 (7 cols): Interactive Multi-Platform Search */}
          <div className="bento-tile lg:col-span-7 rounded-[28px] bg-[#F3F0E6] border border-stone-200/90 p-7 sm:p-8 flex flex-col justify-between gap-8 transition-all duration-300 hover:shadow-[0_24px_60px_-32px_rgba(28,25,23,0.18)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white border border-stone-200/80 text-[#0C132E] shadow-2xs">
                  <Search className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-white border border-stone-200/80 px-3 py-1 font-mono text-[11px] font-medium text-[#1E37CC]">
                  {stat.speed} search
                </span>
              </div>

              <div className="space-y-2 max-w-lg">
                <h3 className="text-2xl font-medium tracking-[-0.025em] text-[#0C132E]">
                  Fast Multi-Platform Creator Search
                </h3>
                <p className="text-sm leading-relaxed text-stone-600">
                  Filter thousands of YouTube, Instagram, and TikTok creators by topic, follower
                  size, country, and engagement rate in under a second.
                </p>
              </div>
            </div>

            {/* Interactive Platform Switcher Strip */}
            <div className="rounded-2xl bg-white border border-stone-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-1.5 rounded-full bg-[#F3F0E6] p-1 border border-stone-200/70">
                {(Object.keys(PLATFORM_STATS) as PlatformKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPlatform(key)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                      platform === key
                        ? "bg-[#1E37CC] text-white shadow-2xs"
                        : "text-stone-600 hover:text-[#0C132E]"
                    )}
                  >
                    {key}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 px-1">
                <div>
                  <p className="text-lg font-semibold tracking-tight text-[#0C132E] tabular-nums">
                    {stat.count}
                  </p>
                  <p className="text-[11px] text-stone-500">{stat.label}</p>
                </div>
                <div className="h-7 w-px bg-stone-200" />
                <span className="rounded-full bg-[#E8ECFA] px-3 py-1 text-xs font-semibold text-[#1E37CC]">
                  {stat.eng}
                </span>
              </div>
            </div>
          </div>

          {/* CARD 2 (5 cols): Deep Warm-Charcoal Anchor Card — Brand-Fit AI */}
          <div className="bento-tile lg:col-span-5 rounded-[28px] bg-[#0C132E] text-white p-7 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden shadow-[0_28px_70px_-28px_rgba(23,21,20,0.55)]">
            {/* Subtle Warm Blush Spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-[#1E37CC]/25 blur-[70px]"
            />

            <div className="relative flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 border border-white/10 text-[#93A8FF]">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="rounded-full bg-white/10 border border-white/10 px-3 py-1 text-[11px] font-medium text-[#93A8FF]">
                AI Brand-Fit
              </span>
            </div>

            {/* Centered High-Contrast Radial Score Ring */}
            <div className="relative flex items-center gap-5 py-1">
              <div className="relative h-28 w-28 shrink-0">
                <svg className="h-28 w-28 -rotate-90" viewBox="0 0 104 104">
                  <circle
                    cx="52"
                    cy="52"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="7"
                  />
                  <circle
                    ref={ringRef}
                    cx="52"
                    cy="52"
                    r={ringRadius}
                    fill="none"
                    stroke="#1E37CC"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringLen}
                    strokeDashoffset={ringLen * 0.06}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tracking-tight text-white tabular-nums">
                  94%
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-medium tracking-[-0.02em] text-white">
                  Clear Brand-Fit Scores
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-stone-400">
                  Instant 0–100% match score from real videos, with honest pros and watch-outs.
                </p>
              </div>
            </div>

            <div className="relative flex flex-wrap gap-2 pt-4 border-t border-white/10 text-[11px] font-medium">
              <span className="rounded-full bg-white/10 px-3 py-1 text-stone-200">
                Real Videos Checked
              </span>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[#93A8FF]">
                High Authenticity
              </span>
            </div>
          </div>

          {/* CARD 3 (4 cols): Personal 3-Step Emails with Visual Step Timeline */}
          <div className="bento-tile lg:col-span-4 rounded-[28px] bg-[#F3F0E6] border border-stone-200/90 p-7 flex flex-col justify-between gap-6 transition-all duration-300 hover:bg-white hover:shadow-[0_20px_50px_-28px_rgba(28,25,23,0.16)]">
            <div className="space-y-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E8ECFA] text-[#1E37CC]">
                <Mail className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0C132E]">
                Personal 3-Step Emails
              </h3>
              <p className="text-sm leading-relaxed text-stone-600">
                Drafts a warm intro and two friendly follow-ups referencing each creator&apos;s
                latest videos.
              </p>
            </div>

            {/* Clean Visual 3-Step Micro-Timeline */}
            <div className="rounded-2xl bg-white border border-stone-200/80 p-3.5 space-y-2.5 text-xs">
              {[
                { day: "Day 1", title: "Personal Pitch", dot: "bg-[#1E37CC]" },
                { day: "Day 4", title: "Value Follow-Up", dot: "bg-[#1E37CC]" },
                { day: "Day 7", title: "Friendly Bump", dot: "bg-[#1E37CC]" },
              ].map((s) => (
                <div key={s.day} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-medium text-stone-800">
                    <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                    {s.title}
                  </span>
                  <span className="font-mono text-[11px] text-stone-400">{s.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CARD 4 (4 cols): Interactive Human Approval Control */}
          <div className="bento-tile lg:col-span-4 rounded-[28px] bg-[#F3F0E6] border border-stone-200/90 p-7 flex flex-col justify-between gap-6 transition-all duration-300 hover:bg-white hover:shadow-[0_20px_50px_-28px_rgba(28,25,23,0.16)]">
            <div className="space-y-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E8ECFA] text-[#1E37CC]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0C132E]">
                You Approve First
              </h3>
              <p className="text-sm leading-relaxed text-stone-600">
                Edit, pause, or approve every email before it sends — with built-in 1-click
                unsubscribe.
              </p>
            </div>

            {/* Interactive Approval Micro-Control */}
            <div className="rounded-2xl bg-white border border-stone-200/80 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0C132E]">
                  {approved ? "Ready to Send" : "Paused by You"}
                </p>
                <p className="text-[11px] text-stone-400">Click to test control</p>
              </div>
              <button
                type="button"
                onClick={() => setApproved((v) => !v)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                  approved
                    ? "bg-[#E8ECFA] text-[#1E37CC]"
                    : "bg-stone-200 text-stone-700"
                )}
              >
                {approved ? "Approved ✓" : "Paused"}
              </button>
            </div>
          </div>

          {/* CARD 5 (4 cols): Smart Replies & Visual Funnel Bars */}
          <div className="bento-tile lg:col-span-4 rounded-[28px] bg-[#F3F0E6] border border-stone-200/90 p-7 flex flex-col justify-between gap-6 transition-all duration-300 hover:bg-white hover:shadow-[0_20px_50px_-28px_rgba(28,25,23,0.16)]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAE6DA] text-stone-800">
                  <BarChart3 className="h-4 w-4" />
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
                  CSV &amp; PDF
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0C132E]">
                Smart Replies &amp; Reports
              </h3>
              <p className="text-sm leading-relaxed text-stone-600">
                Replies sort themselves by interest and update your campaign funnel automatically.
              </p>
            </div>

            {/* Clean Visual 3-Bar Funnel Graphic */}
            <div className="rounded-2xl bg-white border border-stone-200/80 p-3.5 space-y-2">
              {[
                { label: "Sent", pct: "100%", w: "w-full", c: "bg-[#1E37CC]" },
                { label: "Replied", pct: "42%", w: "w-[58%]", c: "bg-[#1E37CC]" },
                { label: "Joined", pct: "18%", w: "w-[32%]", c: "bg-[#1E37CC]" },
              ].map((b) => (
                <div key={b.label} className="flex items-center gap-2 text-[11px]">
                  <span className="w-14 text-stone-500">{b.label}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-stone-100 overflow-hidden">
                    <div className={`h-full rounded-full ${b.w} ${b.c}`} />
                  </div>
                  <span className="font-mono text-stone-700 w-8 text-right">{b.pct}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
