"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  Search,
  Sparkles,
  CheckCircle2,
  Inbox,
  Handshake,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const WORKFLOW_STAGES = [
  {
    num: "01",
    label: "Find",
    icon: Search,
    title: "Find matching creators in under a second",
    desc: "Filter YouTube, Instagram, and TikTok creators by topic, size, country, and engagement — or upload your own CSV list with automatic duplicate checks.",
    metric: "< 1s",
    metricLabel: "Indexed search across 2,000+ profiles",
    pills: ["YouTube Live Stats", "Instagram & TikTok CSV", "Zero Duplicates"],
  },
  {
    num: "02",
    label: "Score",
    icon: Sparkles,
    title: "See instant Brand-Fit scores from real videos",
    desc: "CreatorPulse reads each creator's bio and latest uploads against your campaign brief to give a clear 0–100% match score, pros, and watch-outs.",
    metric: "94%",
    metricLabel: "Average match accuracy on top picks",
    pills: ["Real Videos Checked", "Authenticity Check", "Batch Score up to 10"],
  },
  {
    num: "03",
    label: "Approve",
    icon: CheckCircle2,
    title: "Review & approve personal 3-step emails",
    desc: "AI writes a warm first pitch and two friendly follow-ups referencing each creator's real content. Edit, pause, or test safely before anything sends.",
    metric: "100%",
    metricLabel: "Human-approved before dispatch",
    pills: ["3-Step Sequence", "Safe Test Mode", "1-Click Unsubscribe"],
  },
  {
    num: "04",
    label: "Reply",
    icon: Inbox,
    title: "Replies sorted and answered automatically",
    desc: "Incoming creator replies are tagged by mood and intent (Interested, Rate Talk, Sample Request) with a ready-to-edit reply draft waiting for you.",
    metric: "3.4x",
    metricLabel: "Faster response to interested creators",
    pills: ["Mood & Intent Tags", "Smart Reply Drafts", "Manual Check Flags"],
  },
  {
    num: "05",
    label: "Partner",
    icon: Handshake,
    title: "Confirm deals & export clean reports",
    desc: "Mark creators as Joined with one click, track your full campaign funnel from Sent to Partnered, and export polished CSV or PDF reports for your team.",
    metric: "1-Click",
    metricLabel: "CSV & PDF campaign report exports",
    pills: ["Live Funnel Charts", "Sentiment Breakdown", "Team Ready"],
  },
];

export function AiEngineDark() {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const current = WORKFLOW_STAGES[activeIdx];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            el.querySelectorAll(".wf-reveal"),
            { y: 22 },
            { y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out", clearProps: "transform" }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (spotlightRef.current) {
      gsap.fromTo(
        spotlightRef.current,
        { y: 10 },
        { y: 0, duration: 0.35, ease: "power2.out", clearProps: "transform" }
      );
    }
    if (progressRef.current) {
      const pct = (activeIdx / (WORKFLOW_STAGES.length - 1)) * 100;
      gsap.to(progressRef.current, {
        width: `${pct}%`,
        duration: 0.45,
        ease: "power3.out",
      });
    }
  }, [activeIdx]);

  return (
    <section
      ref={sectionRef}
      id="workflow"
      className="relative scroll-mt-16 overflow-hidden bg-[#0C132E] text-white py-24 sm:py-32"
    >
      {/* Subtle Warm Blush Radial Light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[380px] w-[780px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(30,55,204,0.18)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="wf-reveal mx-auto max-w-2xl text-center space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1 text-xs font-medium text-[#93A8FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1E37CC]" />
            Workflow
          </span>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.038em] leading-[1.06] text-white">
            One smooth workflow from first search to signed deal.
          </h2>
          <p className="text-sm sm:text-base text-stone-400">
            Click any stage below to see how CreatorPulse guides every creator partnership forward.
          </p>
        </div>

        {/* Interactive 5-Stage Connected Pipeline Bar */}
        <div className="wf-reveal mt-14 relative">
          {/* Connecting Track Line (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-6 left-[10%] right-[10%] h-[2px] bg-white/10 rounded-full overflow-hidden"
          >
            <div
              ref={progressRef}
              className="h-full bg-gradient-to-r from-[#1E37CC] to-[#93A8FF] rounded-full"
              style={{ width: "0%" }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = idx === activeIdx;
              const isCompleted = idx < activeIdx;
              return (
                <button
                  key={stage.num}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "group relative flex flex-col items-center text-center rounded-2xl p-4 transition-all duration-200 cursor-pointer border",
                    isActive
                      ? "bg-white/[0.08] border-[#1E37CC]/50 shadow-[0_12px_32px_-12px_rgba(30,55,204,0.3)]"
                      : "bg-white/[0.02] border-white/8 hover:bg-white/[0.05]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-full border transition-all",
                      isActive
                        ? "bg-[#1E37CC] border-[#93A8FF] text-white scale-105"
                        : isCompleted
                        ? "bg-white/15 border-white/20 text-[#93A8FF]"
                        : "bg-[#131D42] border-white/10 text-stone-400 group-hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="mt-3 font-mono text-[10px] text-stone-500">
                    STEP {stage.num}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 text-sm font-semibold",
                      isActive ? "text-white" : "text-stone-300"
                    )}
                  >
                    {stage.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused Stage Spotlight Card */}
        <div
          ref={spotlightRef}
          className="wf-reveal mt-6 rounded-[28px] border border-white/12 bg-white/[0.04] backdrop-blur-xl p-7 sm:p-10 grid gap-8 lg:grid-cols-12 lg:items-center"
        >
          {/* Left Narrative */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-2.5 text-xs font-mono text-[#93A8FF]">
              <span>STAGE {current.num}</span>
              <span className="h-px w-6 bg-white/20" />
              <span className="uppercase tracking-wider">{current.label}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] leading-snug text-white">
              {current.title}
            </h3>

            <p className="text-sm sm:text-base leading-relaxed text-stone-300 max-w-xl">
              {current.desc}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {current.pills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1 text-xs font-medium text-stone-200"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          {/* Right Metric & Next Action */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#131D42] p-6 sm:p-7">
            <div className="space-y-1.5">
              <p className="text-4xl sm:text-5xl font-medium tracking-[-0.035em] text-[#93A8FF]">
                {current.metric}
              </p>
              <p className="text-sm text-stone-400">{current.metricLabel}</p>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              {activeIdx < WORKFLOW_STAGES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => i + 1)}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#0C132E] transition-all hover:bg-stone-200 cursor-pointer"
                >
                  Next: {WORKFLOW_STAGES[activeIdx + 1].label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1E37CC] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#2B46E0]"
                >
                  Start Free Workspace
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}

              <Link
                href="/signup"
                className="text-xs font-medium text-stone-400 hover:text-white transition-colors"
              >
                Try it live →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
