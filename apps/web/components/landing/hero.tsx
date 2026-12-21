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
  Sparkles,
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
      // Crisp foreground entrance (no opacity:0 trap)
      gsap
        .timeline({ defaults: { ease: "power3.out", clearProps: "transform" } })
        .fromTo(".hero-in", { y: 18 }, { y: 0, duration: 0.65, stagger: 0.08 });

      // 1. Drifting organic aurora mesh blobs
      gsap.to(".bg-blob-rose", {
        x: 75,
        y: 35,
        scale: 1.12,
        duration: 8.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".bg-blob-sand", {
        x: -65,
        y: -30,
        scale: 1.08,
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".bg-blob-sage", {
        x: 45,
        y: -45,
        scale: 1.14,
        duration: 9.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // 2. Slow rotating editorial signal orbits
      gsap.to(".bg-orbit-cw", {
        rotation: 360,
        transformOrigin: "50% 50%",
        duration: 46,
        repeat: -1,
        ease: "none",
      });
      gsap.to(".bg-orbit-ccw", {
        rotation: -360,
        transformOrigin: "50% 50%",
        duration: 62,
        repeat: -1,
        ease: "none",
      });

      // 3. Gentle expanding CreatorPulse ripple rings
      gsap.fromTo(
        ".bg-pulse-ring",
        { scale: 0.72, opacity: 0.32 },
        {
          scale: 1.28,
          opacity: 0,
          duration: 5.5,
          stagger: 2.75,
          repeat: -1,
          ease: "power1.out",
          transformOrigin: "50% 50%",
        }
      );

      // 4. Subtle GSAP mouse parallax on the ambient layer
      if (parallaxRef.current && heroRef.current) {
        const xTo = gsap.quickTo(parallaxRef.current, "x", { duration: 1.1, ease: "power3.out" });
        const yTo = gsap.quickTo(parallaxRef.current, "y", { duration: 1.1, ease: "power3.out" });

        const onMove = (e: MouseEvent) => {
          const rect = heroRef.current?.getBoundingClientRect();
          if (!rect) return;
          const relX = (e.clientX - rect.left) / rect.width - 0.5;
          const relY = (e.clientY - rect.top) / rect.height - 0.5;
          xTo(relX * -28);
          yTo(relY * -20);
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
      className="relative overflow-hidden bg-[#FAF9F7] pt-20 pb-24 sm:pt-28 sm:pb-32"
    >
      {/* Architectural 1px vertical framing hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-6xl border-x border-stone-200/60"
      />

      {/* Subtle Architectural Dot Matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.35] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_45%,#000_35%,transparent_100%)]"
      />

      {/* GSAP Animated Ambient Background Layer (Aurora Blobs + Pulse Orbits) */}
      <div
        ref={parallaxRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Drifting Aurora Blobs */}
        <div className="bg-blob-rose absolute -top-24 left-[18%] h-[420px] w-[420px] rounded-full bg-[#D19A9A]/30 blur-[110px]" />
        <div className="bg-blob-sand absolute top-[12%] right-[14%] h-[400px] w-[440px] rounded-full bg-[#E8D5BC]/45 blur-[110px]" />
        <div className="bg-blob-sage absolute -bottom-24 left-[36%] h-[360px] w-[420px] rounded-full bg-[#B9D1BC]/30 blur-[115px]" />

        {/* Concentric Rotating Signal Orbits & Expanding Pulse Rings */}
        <svg
          viewBox="0 0 1200 700"
          fill="none"
          className="absolute inset-0 h-full w-full opacity-90"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Expanding CreatorPulse Ripples */}
          <circle
            className="bg-pulse-ring"
            cx="600"
            cy="330"
            r="220"
            stroke="#C88484"
            strokeWidth="1.2"
          />
          <circle
            className="bg-pulse-ring"
            cx="600"
            cy="330"
            r="220"
            stroke="#A8A29E"
            strokeWidth="1"
          />

          {/* Orbit 1 (Clockwise) */}
          <g className="bg-orbit-cw">
            <circle
              cx="600"
              cy="330"
              r="265"
              stroke="rgba(28,25,23,0.06)"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <circle cx="865" cy="330" r="4.5" fill="#C88484" opacity="0.7" />
            <circle cx="335" cy="330" r="3" fill="#4E6B52" opacity="0.55" />
          </g>

          {/* Orbit 2 (Counter-Clockwise) */}
          <g className="bg-orbit-ccw">
            <circle
              cx="600"
              cy="330"
              r="375"
              stroke="rgba(200,132,132,0.10)"
              strokeWidth="1"
            />
            <circle cx="600" cy="-45" r="4" fill="#1C1917" opacity="0.35" />
            <circle cx="975" cy="330" r="5" fill="#D19A9A" opacity="0.65" />
            <circle cx="225" cy="330" r="3.5" fill="#C88484" opacity="0.45" />
          </g>
        </svg>
      </div>

      {/* Foreground Hero Content */}
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Top Pill */}
        <div className="hero-in inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-white/90 backdrop-blur-md px-4 py-1.5 text-xs font-medium text-stone-700 shadow-[0_2px_10px_-4px_rgba(28,25,23,0.12)] mb-7">
          <Sparkles className="h-3.5 w-3.5 text-[#C88484]" />
          AI Creator Discovery · Brand-Fit · Personal Outreach
        </div>

        {/* Monumental Clean Headline */}
        <h1 className="hero-in text-[2.6rem] sm:text-[4.1rem] lg:text-[4.75rem] font-medium tracking-[-0.042em] leading-[1.04] text-stone-950">
          Find &amp; partner with{" "}
          <span className="bg-gradient-to-r from-[#A56262] via-[#C88484] to-stone-700 bg-clip-text text-transparent">
            the right creators
          </span>{" "}
          in minutes.
        </h1>

        <p className="hero-in mt-6 text-base sm:text-lg leading-relaxed text-stone-600 max-w-xl mx-auto">
          Search YouTube, Instagram, and TikTok creators, check instant Brand-Fit scores from real
          videos, and approve personal 3-step emails before anything sends.
        </p>

        {/* Clean Softly Glowing Search Bar */}
        <div className="hero-in mt-10 mx-auto max-w-2xl">
          <div className="relative rounded-full p-[1.5px] bg-gradient-to-r from-[#E6C5C5] via-[#D19A9A]/60 to-[#DDD5C9] shadow-[0_20px_60px_-20px_rgba(200,132,132,0.45),0_4px_16px_-4px_rgba(28,25,23,0.06)]">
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
                  className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-950 px-6 py-3 text-sm font-medium text-white transition-all hover:bg-stone-800 cursor-pointer shrink-0"
              >
                Find Creators
                <ArrowRight className="h-4 w-4 text-[#E6B8B8]" />
              </button>
            </form>
          </div>

          {/* Quick-Fill Niche Chips */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-stone-400">Try:</span>
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className="rounded-full border border-stone-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1 text-stone-600 transition-colors hover:border-stone-300 hover:bg-white hover:text-stone-950 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Quiet Platform Trust Strip */}
        <div className="hero-in mt-14 pt-8 border-t border-stone-200/70 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-stone-500">
          <span className="inline-flex items-center gap-2 text-stone-700">
            <Youtube className="h-4 w-4 text-rose-500" />
            Live YouTube Stats
          </span>
          <span className="inline-flex items-center gap-2 text-stone-700">
            <Instagram className="h-4 w-4 text-[#C88484]" />
            Instagram &amp; TikTok Lists
          </span>
          <span className="inline-flex items-center gap-2 text-stone-700">
            <Mail className="h-4 w-4 text-stone-700" />
            3-Step Personal Outreach
          </span>
          <span className="inline-flex items-center gap-2 text-stone-700">
            <ShieldCheck className="h-4 w-4 text-[#4E6B52]" />
            You Approve Every Message
          </span>
        </div>
      </div>
    </section>
  );
}
