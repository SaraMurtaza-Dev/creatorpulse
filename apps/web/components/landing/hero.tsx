"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowRight,
  Search,
  Youtube,
  Instagram,
  Mail,
  ShieldCheck,
} from "lucide-react";

const QUICK_PROMPTS = [
  "Tech & SaaS YouTubers",
  "Clean Skincare Creators",
  "Fitness & Wellness TikTok",
];

export function Hero() {
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Choreographed cinematic GSAP entrance reveal
      const tl = gsap.timeline({
        defaults: { ease: "power4.out", clearProps: "transform,opacity,filter" },
      });

      tl.fromTo(
        ".hero-ambient-layer",
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.1, ease: "power2.out" },
        0
      )
        .fromTo(
          ".hero-word-inner",
          { yPercent: 115, rotateZ: 2.5, opacity: 0 },
          {
            yPercent: 0,
            rotateZ: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.05,
            ease: "power4.out",
          },
          0.12
        )
        .fromTo(
          ".hero-sub-in",
          { y: 18, opacity: 0, filter: "blur(6px)" },
          { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.75, ease: "power3.out" },
          0.48
        )
        .fromTo(
          ".hero-search-in",
          { y: 24, scale: 0.95, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.75, ease: "back.out(1.25)" },
          0.62
        )
        .fromTo(
          ".hero-chip-in",
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: "power3.out" },
          0.8
        )
        .fromTo(
          ".hero-divider-in",
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.7, ease: "power3.inOut", transformOrigin: "center" },
          0.88
        )
        .fromTo(
          ".hero-trust-item",
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: "power3.out" },
          0.96
        );

      // 1. Gentle flowing silk wave motion
      gsap.to(".bg-silk-1", {
        x: 40,
        y: -14,
        duration: 7,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".bg-silk-2", {
        x: -36,
        y: 12,
        duration: 9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // 2. Subtle GSAP mouse parallax on the ambient layer
      if (parallaxRef.current && heroRef.current) {
        const xTo = gsap.quickTo(parallaxRef.current, "x", { duration: 1.1, ease: "power3.out" });
        const yTo = gsap.quickTo(parallaxRef.current, "y", { duration: 1.1, ease: "power3.out" });

        const onMove = (e: MouseEvent) => {
          const rect = heroRef.current?.getBoundingClientRect();
          if (!rect) return;
          const relX = (e.clientX - rect.left) / rect.width - 0.5;
          const relY = (e.clientY - rect.top) / rect.height - 0.5;
          xTo(relX * -22);
          yTo(relY * -14);
        };

        heroRef.current.addEventListener("mousemove", onMove);
        return () => heroRef.current?.removeEventListener("mousemove", onMove);
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/signup?q=${encodeURIComponent(trimmed)}` : "/signup");
  };

  return (
    <section
      ref={heroRef}
      id="creators"
      className="relative overflow-hidden bg-[#F3F0E6] pt-20 pb-24 sm:pt-28 sm:pb-32"
    >
      {/* Architectural 1px vertical framing hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-6xl border-x border-stone-200/60"
      />

      {/* Swiss Editorial Fine Grid Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(30,55,204,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,55,204,0.06)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_80%_68%_at_50%_40%,#000_40%,transparent_100%)]"
      />

      {/* GSAP Flowing Silk Cobalt Waves Layer */}
      <div
        ref={parallaxRef}
        aria-hidden="true"
        className="hero-ambient-layer pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 640"
          fill="none"
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="cobaltSilkGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1E37CC" stopOpacity="0" />
              <stop offset="50%" stopColor="#1E37CC" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#1E37CC" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cobaltRibbonFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E37CC" stopOpacity="0.07" />
              <stop offset="100%" stopColor="#F3F0E6" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g className="bg-silk-1">
            <path
              d="M -80 430 C 260 310, 520 510, 860 390 C 1120 298, 1310 380, 1520 320 L 1520 660 L -80 660 Z"
              fill="url(#cobaltRibbonFill)"
            />
            <path
              d="M -80 430 C 260 310, 520 510, 860 390 C 1120 298, 1310 380, 1520 320"
              stroke="url(#cobaltSilkGrad)"
              strokeWidth="2"
            />
          </g>

          <g className="bg-silk-2">
            <path
              d="M -80 180 C 310 270, 620 90, 980 205 C 1220 280, 1360 190, 1520 220"
              stroke="url(#cobaltSilkGrad)"
              strokeWidth="1.5"
              strokeDasharray="6 8"
            />
          </g>
        </svg>
      </div>

      {/* Foreground Hero Content */}
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Monumental Clean Headline with Masked Word-by-Word Reveal */}
        <h1 className="text-[2.1rem] sm:text-[3.1rem] lg:text-[3.5rem] font-medium tracking-[-0.038em] leading-[1.08] text-[#0C132E]">
          {[
            { text: "Find", accent: false },
            { text: "&", accent: false },
            { text: "partner", accent: false },
            { text: "with", accent: false },
            { text: "the", accent: true },
            { text: "right", accent: true },
            { text: "creators", accent: true },
            { text: "in", accent: false },
            { text: "minutes.", accent: false },
          ].map((word, idx) => (
            <span
              key={`${word.text}-${idx}`}
              className="inline-block overflow-hidden align-bottom pb-[0.06em] mr-[0.22em] last:mr-0"
            >
              <span
                className={
                  word.accent
                    ? "hero-word-inner inline-block text-[#1E37CC]"
                    : "hero-word-inner inline-block"
                }
              >
                {word.text}
              </span>
            </span>
          ))}
        </h1>

        <p className="hero-sub-in mt-6 text-base sm:text-lg leading-relaxed text-stone-600 max-w-xl mx-auto">
          Search YouTube, Instagram, and TikTok creators, check instant Brand-Fit scores from real
          videos, and approve personal 3-step emails before anything sends.
        </p>

        {/* Clean Softly Glowing Search Bar */}
        <div className="mt-10 mx-auto max-w-2xl">
          <div className="hero-search-in relative rounded-full p-[1.5px] bg-gradient-to-r from-[#93A8FF] via-[#1E37CC]/60 to-[#C5D0F5] shadow-[0_20px_60px_-20px_rgba(30,55,204,0.45),0_4px_16px_-4px_rgba(28,25,23,0.06)]">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-full bg-white/95 backdrop-blur-md p-1.5 sm:pl-5"
            >
              <div className="flex flex-1 items-center gap-3 px-3 sm:px-0 py-2">
                <Search className="h-4 w-4 shrink-0 text-stone-400" />
                <input
                  type="text"
                  aria-label="Search creator handle or niche"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Paste a YouTube @handle or type a niche (e.g. skincare, tech)..."
                  className="w-full bg-transparent text-sm text-[#0C132E] placeholder:text-stone-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E37CC] px-6 py-3 text-sm font-medium text-white transition-all hover:bg-[#162AA3] cursor-pointer shrink-0"
              >
                Find Creators
                <ArrowRight className="h-4 w-4 text-[#93A8FF]" />
              </button>
            </form>
          </div>

          {/* Quick-Fill Niche Chips */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="hero-chip-in text-stone-400">Try:</span>
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className="hero-chip-in rounded-full border border-stone-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1 text-stone-600 transition-colors hover:border-stone-300 hover:bg-white hover:text-[#0C132E] cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Animated Divider Hairline + Quiet Platform Trust Strip */}
        <div className="hero-divider-in mt-14 h-px w-full bg-stone-200/80" />
        <div className="pt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-stone-500">
          <span className="hero-trust-item inline-flex items-center gap-2 text-stone-700">
            <Youtube className="h-4 w-4 text-rose-500" />
            Live YouTube Stats
          </span>
          <span className="hero-trust-item inline-flex items-center gap-2 text-stone-700">
            <Instagram className="h-4 w-4 text-[#1E37CC]" />
            Instagram &amp; TikTok Lists
          </span>
          <span className="hero-trust-item inline-flex items-center gap-2 text-stone-700">
            <Mail className="h-4 w-4 text-stone-700" />
            3-Step Personal Outreach
          </span>
          <span className="hero-trust-item inline-flex items-center gap-2 text-stone-700">
            <ShieldCheck className="h-4 w-4 text-[#1E37CC]" />
            You Approve Every Message
          </span>
        </div>
      </div>
    </section>
  );
}
