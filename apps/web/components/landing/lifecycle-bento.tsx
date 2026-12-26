"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Search, Mail, Sparkles, Check } from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: Search,
    title: "Discover creators who actually fit",
    desc: "Filter YouTube, Instagram, and TikTok creators by topic, size, and engagement — or upload your own CSV list in seconds.",
    pill: "Fast search",
    pillStyle: "bg-[#EAE6DA] text-stone-700",
    visual: (
      <div className="rounded-xl bg-[#F3F0E6] border border-stone-200/80 px-3.5 py-2.5 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-1.5 font-medium text-stone-700">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          YouTube
          <span className="text-stone-300">·</span>
          Instagram
          <span className="text-stone-300">·</span>
          TikTok
        </div>
        <span className="font-mono font-semibold text-[#1E37CC]">&lt;1s</span>
      </div>
    ),
  },
  {
    num: "02",
    icon: Sparkles,
    title: "Approve personal 3-step emails",
    desc: "CreatorPulse checks each creator's latest videos and drafts warm, personal outreach. You review and approve every email first.",
    pill: "You stay in control",
    pillStyle: "bg-[#E8ECFA] text-[#1E37CC]",
    featured: true,
    visual: (
      <div className="rounded-xl bg-[#F3F0E6] border border-stone-200/80 px-3.5 py-2.5 flex items-center justify-between text-[11px] font-medium">
        <span className="text-stone-500">Draft</span>
        <span className="h-px flex-1 mx-2 bg-stone-200" />
        <span className="text-stone-500">Edit</span>
        <span className="h-px flex-1 mx-2 bg-stone-200" />
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8ECFA] px-2.5 py-0.5 text-[#1E37CC] font-semibold">
          <Check className="h-3 w-3" />
          Approved
        </span>
      </div>
    ),
  },
  {
    num: "03",
    icon: Mail,
    title: "Sort replies & grow partnerships",
    desc: "Incoming replies are grouped by interest automatically so you never miss a creator who wants to collaborate — with 1-click reports.",
    pill: "Zero missed replies",
    pillStyle: "bg-[#E8ECFA] text-[#1E37CC]",
    visual: (
      <div className="rounded-xl bg-[#F3F0E6] border border-stone-200/80 px-3.5 py-2.5 flex items-center justify-between gap-1.5 text-[11px] font-medium">
        <span className="rounded-full bg-[#E8ECFA] px-2.5 py-0.5 text-[#1E37CC]">Interested</span>
        <span className="rounded-full bg-[#E8ECFA] px-2.5 py-0.5 text-[#1E37CC]">Rate Talk</span>
        <span className="rounded-full bg-[#1E37CC] px-2.5 py-0.5 text-white">Joined</span>
      </div>
    ),
  },
];

export function LifecycleBento() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            el.querySelectorAll(".soft-step-card"),
            { y: 24 },
            { y: 0, duration: 0.65, stagger: 0.1, ease: "power3.out", clearProps: "transform" }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative scroll-mt-16 bg-[#F3F0E6] py-24 sm:py-28 border-t border-stone-200/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1 text-xs font-medium text-stone-700">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1E37CC]" />
            How It Works
          </span>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.038em] leading-[1.06] text-[#0C132E]">
            Three calm steps from discovery to signed creator.
          </h2>
        </div>

        <div className="relative mt-14 grid gap-6 md:grid-cols-3 items-stretch">
          {/* Desktop Architectural Flow Connector */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-14 left-[18%] right-[18%] border-t border-dashed border-stone-300"
          />

          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className={`soft-step-card relative rounded-[28px] bg-white p-7 sm:p-8 flex flex-col justify-between gap-7 transition-all duration-300 hover:-translate-y-1 ${
                  step.featured
                    ? "border border-stone-300/90 shadow-[0_26px_65px_-28px_rgba(28,25,23,0.20)] md:-translate-y-2"
                    : "border border-stone-200/80 shadow-[0_14px_40px_-28px_rgba(28,25,23,0.12)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1E37CC] text-white shadow-sm">
                      <Icon className="h-4 w-4 text-[#93A8FF]" />
                    </span>
                    <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${step.pillStyle}`}>
                      {step.pill}
                    </span>
                  </div>

                  <p className="mt-6 font-mono text-xs font-semibold tracking-wider text-stone-300">
                    STEP {step.num}
                  </p>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-[#0C132E] leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{step.desc}</p>
                </div>

                {step.visual}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
