"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ChevronRight, Search, Sparkles, ShieldCheck } from "lucide-react";

const BOTTOM_PILLARS = [
  {
    href: "#suite",
    icon: Search,
    title: "MULTI-PLATFORM DISCOVERY",
    body: "Filter 2,100+ YouTube, Instagram & TikTok creators by niche and ER% in under 2ms.",
  },
  {
    href: "#benefits",
    icon: Sparkles,
    title: "HONEST AI BRAND-FIT",
    body: "Transparent 0–100% alignment scores grounded in real recent creator videos.",
  },
  {
    href: "#workflow",
    icon: ShieldCheck,
    title: "YOU APPROVE EVERY SEND",
    body: "Personal 3-step cold email sequences staged for human approval with 1-click unsubscribe.",
  },
];

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", clearProps: "transform,opacity" },
      });

      tl.fromTo(
        ".partify-text-in",
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 },
        0.05
      )
        .fromTo(
          ".partify-cluster",
          { scale: 0.86, opacity: 0, transformOrigin: "center center" },
          { scale: 1, opacity: 1, duration: 0.85, stagger: 0.1, ease: "back.out(1.25)" },
          0.18
        )
        .fromTo(
          ".partify-strip-item",
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.08 },
          0.48
        );

      // Gentle floating motion on the cobalt & periwinkle clusters
      gsap.to(".cluster-float-a", {
        y: -7,
        x: 4,
        duration: 4.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".cluster-float-b", {
        y: 6,
        x: -5,
        duration: 5.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".inline-spark-mark", {
        rotate: 6,
        y: -3,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Subtle GSAP mouse parallax on the geometric right artwork
      if (artRef.current && heroRef.current) {
        const xTo = gsap.quickTo(artRef.current, "x", { duration: 0.9, ease: "power3.out" });
        const yTo = gsap.quickTo(artRef.current, "y", { duration: 0.9, ease: "power3.out" });

        const onMove = (e: MouseEvent) => {
          const rect = heroRef.current?.getBoundingClientRect();
          if (!rect) return;
          const rx = (e.clientX - rect.left) / rect.width - 0.5;
          const ry = (e.clientY - rect.top) / rect.height - 0.5;
          xTo(rx * 18);
          yTo(ry * 14);
        };

        heroRef.current.addEventListener("mousemove", onMove);
        return () => heroRef.current?.removeEventListener("mousemove", onMove);
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      id="creators"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden bg-[#F3F0E6]"
    >
      {/* Main Split Stage */}
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 flex items-center py-12 sm:py-16">
        <div className="grid w-full items-center gap-10 lg:grid-cols-12">
          {/* LEFT COLUMN (6 cols): Monumental Left-Aligned Headline with Signature Connected Pill Highlights */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="partify-text-in text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.16] text-[#0C132E]">
              <span className="block">Discover the joy of</span>

              <span className="block mt-1.5">
                <span
                  style={{ backgroundColor: "#D8E0FF" }}
                  className="inline-block rounded-2xl px-4 py-0.5 text-[#0C132E] font-medium"
                >
                  effortless
                </span>{" "}
                creator
              </span>

              <span className="block mt-1.5">
                sourcing{" "}
                <span
                  style={{ backgroundColor: "#D8E0FF" }}
                  className="inline-block rounded-2xl px-4 py-0.5 text-[#1E37CC] font-medium"
                >
                  with CreatorPulse.
                </span>
              </span>
            </h1>

            <p className="partify-text-in max-w-md text-sm sm:text-base leading-relaxed text-[#0C132E]/65">
              CreatorPulse AI is ready to transform how your brand discovers creators, scores
              real Brand-Fit, and launches personal outreach you approve first.
            </p>
          </div>

          {/* RIGHT COLUMN (6 cols): Ultra-Crisp Architectural Connected-Node Mosaic + Live CreatorPulse Micro-Signals */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <div ref={artRef} className="relative w-full max-w-[500px] aspect-[1.06/1] select-none">
              <svg
                viewBox="0 0 520 490"
                fill="none"
                className="h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="cpCobaltMain" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2D4BFF" />
                    <stop offset="100%" stopColor="#1E37CC" />
                  </linearGradient>
                  <linearGradient id="cpPeriwinkle" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#B4C3FF" />
                    <stop offset="100%" stopColor="#7C94FF" />
                  </linearGradient>
                  <linearGradient id="cpNavyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#182352" />
                    <stop offset="100%" stopColor="#0C132E" />
                  </linearGradient>
                  <filter id="cpSoftShadow" x="-15%" y="-15%" width="130%" height="140%">
                    <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#0C132E" floodOpacity="0.14" />
                  </filter>
                  <filter id="cpCobaltGlow" x="-20%" y="-20%" width="140%" height="150%">
                    <feDropShadow dx="0" dy="16" stdDeviation="16" floodColor="#1E37CC" floodOpacity="0.28" />
                  </filter>
                </defs>

                {/* 1. Architectural Swiss Dot-Matrix Grid */}
                <g fill="#0C132E" fillOpacity="0.18">
                  {Array.from({ length: 8 }).map((_, row) =>
                    Array.from({ length: 8 }).map((__, col) => (
                      <circle
                        key={`${row}-${col}`}
                        cx={46 + col * 60}
                        cy={36 + row * 60}
                        r="1.6"
                      />
                    ))
                  )}
                </g>

                {/* 2. Precision Blueprint Orthogonal Connector Lines */}
                <g stroke="#0C132E" strokeOpacity="0.12" strokeWidth="1.25" strokeDasharray="4 5">
                  <path d="M 106 276 L 106 156 L 226 156" />
                  <path d="M 346 96 L 406 96 L 406 216" />
                  <path d="M 286 276 L 286 396 L 406 396" />
                </g>

                {/* 3. Subtle Technical Wireframe Framing Tiles */}
                <rect
                  x="76"
                  y="66"
                  width="120"
                  height="120"
                  rx="24"
                  stroke="#0C132E"
                  strokeOpacity="0.08"
                  strokeWidth="1.2"
                />
                <rect
                  x="256"
                  y="306"
                  width="120"
                  height="120"
                  rx="24"
                  stroke="#0C132E"
                  strokeOpacity="0.08"
                  strokeWidth="1.2"
                />

                {/* 4. Crisp Structural Warm-Stone Architectural Tiles (Zero blur artifacts!) */}
                <g className="partify-cluster">
                  <rect x="64" y="216" width="144" height="84" rx="26" fill="#E6E1D3" />
                  <rect x="136" y="156" width="84" height="144" rx="26" fill="#E6E1D3" />
                  <rect x="256" y="126" width="144" height="84" rx="26" fill="#E6E1D3" />
                  <rect x="316" y="126" width="84" height="154" rx="26" fill="#E6E1D3" />
                  <rect x="256" y="296" width="84" height="144" rx="26" fill="#E6E1D3" />
                  <rect x="256" y="356" width="144" height="84" rx="26" fill="#E6E1D3" />
                </g>

                {/* 5. Signature Royal Cobalt (#1E37CC) Interlocking Precision Cluster */}
                <g className="partify-cluster cluster-float-a" filter="url(#cpCobaltGlow)">
                  {/* Horizontal bridge bar */}
                  <rect x="148" y="88" width="212" height="68" rx="24" fill="url(#cpCobaltMain)" />
                  {/* Vertical cross tower */}
                  <rect x="206" y="34" width="68" height="176" rx="24" fill="url(#cpCobaltMain)" />
                  {/* Upper-right stepping stone */}
                  <rect x="322" y="34" width="72" height="72" rx="24" fill="url(#cpCobaltMain)" />
                  {/* Crisp inner cream aperture window */}
                  <rect x="224" y="106" width="32" height="32" rx="10" fill="#F3F0E6" />
                  {/* Specular highlight dots */}
                  <circle cx="358" cy="70" r="6" fill="#FFFFFF" fillOpacity="0.35" />
                </g>

                {/* 6. Soft Periwinkle-Cobalt (#8EA4FF) Right Architectural Ribbon */}
                <g className="partify-cluster cluster-float-b" filter="url(#cpSoftShadow)">
                  <rect x="366" y="218" width="68" height="156" rx="24" fill="url(#cpPeriwinkle)" />
                  <rect x="366" y="176" width="114" height="66" rx="22" fill="url(#cpPeriwinkle)" />
                  <rect x="366" y="330" width="114" height="66" rx="22" fill="url(#cpPeriwinkle)" />
                  {/* Subtle inner detail line */}
                  <rect
                    x="386"
                    y="264"
                    width="28"
                    height="44"
                    rx="10"
                    fill="#FFFFFF"
                    fillOpacity="0.32"
                  />
                </g>

                {/* 7. Crisp Midnight Navy (#0C132E) Anchor Nodes */}
                <g className="partify-cluster cluster-float-b" filter="url(#cpSoftShadow)">
                  <rect x="236" y="256" width="64" height="64" rx="20" fill="url(#cpNavyGrad)" />
                  <rect x="278" y="298" width="58" height="58" rx="18" fill="#3B5BFF" />
                  <circle cx="268" cy="288" r="7" fill="#9EB0FF" />
                </g>

                {/* 8. Left Midnight Navy Precision Hub */}
                <g className="partify-cluster cluster-float-a" filter="url(#cpSoftShadow)">
                  <rect x="86" y="236" width="44" height="44" rx="14" fill="#0C132E" />
                  <circle cx="108" cy="258" r="6.5" fill="#F3F0E6" />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Anchored 4-Column Architectural Feature Strip (exact Partify bottom rail) */}
      <div className="w-full border-t border-[#DFD9C9] bg-[#FAF8F2]/85 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-[#DFD9C9]">
          {/* Col 1: Solid Midnight Navy Pill CTA */}
          <div className="partify-strip-item lg:col-span-3 flex items-center justify-center sm:justify-start px-6 py-6">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-full bg-[#0C132E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.09em] text-white shadow-sm transition-all hover:bg-[#1E37CC]"
            >
              Get Started
            </Link>
          </div>

          {/* Cols 2-4: 3 Crisp Technical Feature Pillars */}
          {BOTTOM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <a
                key={pillar.title}
                href={pillar.href}
                className="partify-strip-item lg:col-span-3 group flex items-start gap-3.5 px-6 py-5 transition-colors hover:bg-white/80"
              >
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DFD9C9] bg-white text-[#1E37CC] shadow-2xs transition-colors group-hover:bg-[#1E37CC] group-hover:text-white group-hover:border-[#1E37CC]">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#0C132E] group-hover:text-[#1E37CC] transition-colors">
                    <span>{pillar.title}</span>
                    <ChevronRight className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#0C132E]/60">
                    {pillar.body}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
