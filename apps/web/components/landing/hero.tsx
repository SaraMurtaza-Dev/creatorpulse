"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CheckCircle2, Sparkles } from "lucide-react";

const TRUST_LOGOS = [
  "YouTube Data API v3",
  "Instagram CSV",
  "TikTok CSV",
  "OpenAI Brand-Fit",
  "SMTP & Sandbox",
  "PDF & CSV Reports",
];

const RADAR_NODES = [
  { id: 0, x: 14, y: 20, label: "ENRICHING YOUTUBE\nCHANNELS" },
  { id: 1, x: 56, y: 17, label: "VERIFYING CREATOR\nBUSINESS EMAILS" },
  { id: 2, x: 30, y: 51, label: "SCORING AI\nBRAND-FIT (94%)" },
  { id: 3, x: 84, y: 50, label: "FILTERING NICHE\n& LOCATION" },
  { id: 4, x: 14, y: 80, label: "FETCHING RECENT\nVIDEO METRICS" },
  { id: 5, x: 67, y: 81, label: "DRAFTING 3-STEP\nOUTREACH" },
];

export function Hero() {
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"free" | "sandbox">("free");
  const [email, setEmail] = useState("");
  const [activeNode, setActiveNode] = useState(2);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".apollo-hero-in",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );

      // Dreamy flowing aurora mesh motion in our Cream + Cobalt + Periwinkle palette
      gsap.to(".mesh-blob-1", {
        x: 45,
        y: -25,
        scale: 1.12,
        duration: 7,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".mesh-blob-2", {
        x: -40,
        y: 30,
        scale: 1.08,
        duration: 8.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".mesh-blob-3", {
        x: 30,
        y: 22,
        duration: 9.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Cycle active radar node & glide the Royal Cobalt sparkle cursor to it
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveNode((prev) => (prev + 1) % RADAR_NODES.length);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const spark = sparkRef.current;
    if (!spark) return;
    const target = RADAR_NODES[activeNode];
    gsap.to(spark, {
      left: `${target.x}%`,
      top: `${target.y}%`,
      duration: 1.05,
      ease: "power3.inOut",
    });
  }, [activeNode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    router.push(cleaned ? `/signup?email=${encodeURIComponent(cleaned)}` : "/signup");
  };

  return (
    <section
      ref={heroRef}
      id="creators"
      className="bg-[#EAE6DA] px-3 sm:px-5 lg:px-6 pb-4"
    >
      {/* Crisp Framed Editorial Ivory Sheet */}
      <div className="mx-auto max-w-7xl rounded-2xl bg-[#FDFCF8] border border-[#E0DBD0] px-4 sm:px-8 lg:px-12 pt-14 sm:pt-18 pb-10 shadow-[0_8px_30px_-20px_rgba(12,19,46,0.12)]">
        <div className="mx-auto max-w-2xl text-center">
          {/* Monumental Editorial Serif Headline */}
          <h1 className="apollo-hero-in font-serif text-4xl sm:text-6xl lg:text-[64px] font-normal tracking-[-0.03em] leading-[1.04] text-[#0C132E]">
            Grow partnerships with one connected creator system
          </h1>

          <p className="apollo-hero-in mt-5 text-sm sm:text-base leading-relaxed text-[#4A5268] max-w-lg mx-auto">
            Spend more time partnering, not managing tools — with the AI system built for YouTube,
            Instagram, and TikTok creator discovery and outreach.
          </p>

          {/* Segmented Mode Toggle */}
          <div className="apollo-hero-in mt-7 inline-flex w-full max-w-md rounded-xl border border-[#DFD9C9] bg-[#F3F0E6] p-1">
            <button
              type="button"
              onClick={() => setMode("free")}
              className={`flex-1 rounded-lg py-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                mode === "free"
                  ? "bg-[#0C132E] text-white shadow-xs"
                  : "text-[#0C132E]/70 hover:text-[#0C132E]"
              }`}
            >
              Sign up for free
            </button>
            <button
              type="button"
              onClick={() => setMode("sandbox")}
              className={`flex-1 rounded-lg py-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                mode === "sandbox"
                  ? "bg-[#0C132E] text-white shadow-xs"
                  : "text-[#0C132E]/70 hover:text-[#0C132E]"
              }`}
            >
              Try Sandbox Mode
            </button>
          </div>

          {/* Quiet Compliance Pill */}
          <div className="apollo-hero-in mt-4 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F0E6] px-3 py-1 text-[11.5px] font-medium text-[#4A5268]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1E37CC]" />
              {mode === "free"
                ? "No credit card required"
                : "Safe Test Mode · Zero external emails sent"}
            </span>
          </div>

          {/* Inline Email Capture Form */}
          <form
            onSubmit={handleSubmit}
            className="apollo-hero-in mt-4 mx-auto flex max-w-md flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter work email"
              aria-label="Work email"
              className="h-11 flex-1 rounded-lg border border-[#D4CFC2] bg-white px-4 text-sm text-[#0C132E] placeholder:text-[#4A5268]/60 focus:border-[#1E37CC] focus:outline-none focus:ring-2 focus:ring-[#1E37CC]/15"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-lg bg-[#1E37CC] px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#162AA3] cursor-pointer"
            >
              {mode === "free" ? "Sign up for free" : "Launch Sandbox"}
            </button>
          </form>

          <p className="apollo-hero-in mt-3.5 text-[11.5px] text-[#4A5268]">
            Already have a workspace?{" "}
            <Link
              href="/login"
              className="font-medium text-[#1E37CC] underline underline-offset-4 hover:text-[#162AA3]"
            >
              Log in here
            </Link>
          </p>
        </div>

        {/* LIVE IRIDESCENT COBALT/CREAM AI RADAR CANVAS (exact Apollo hero centerpiece in our color scheme) */}
        <div className="apollo-hero-in relative mt-10 sm:mt-12 h-[320px] sm:h-[420px] w-full rounded-2xl overflow-hidden border border-[#DCE3FF] bg-[#EDF1FF] select-none">
          {/* Flowing Luminous Mesh Blobs in Warm Cream + Sky Periwinkle + Royal Cobalt */}
          <div
            aria-hidden="true"
            className="mesh-blob-1 pointer-events-none absolute -top-24 -left-16 h-[380px] w-[520px] rounded-full blur-[70px] opacity-80"
            style={{
              background:
                "radial-gradient(circle, rgba(147,168,255,0.85) 0%, rgba(216,224,255,0.65) 50%, transparent 75%)",
            }}
          />
          <div
            aria-hidden="true"
            className="mesh-blob-2 pointer-events-none absolute -top-16 right-[-6%] h-[400px] w-[540px] rounded-full blur-[75px] opacity-80"
            style={{
              background:
                "radial-gradient(circle, rgba(30,55,204,0.34) 0%, rgba(124,148,255,0.5) 45%, rgba(243,240,230,0.6) 75%)",
            }}
          />
          <div
            aria-hidden="true"
            className="mesh-blob-3 pointer-events-none absolute -bottom-24 left-[18%] h-[360px] w-[620px] rounded-full blur-[75px] opacity-90"
            style={{
              background:
                "radial-gradient(circle, rgba(243,240,230,0.95) 0%, rgba(196,208,255,0.7) 50%, rgba(30,55,204,0.22) 85%)",
            }}
          />

          {/* Soft Glass Veil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white/15 backdrop-blur-[2px]"
          />

          {/* Interactive Pulsing Concentric Radar Nodes */}
          {RADAR_NODES.map((node) => {
            const isActive = activeNode === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setActiveNode(node.id)}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="group absolute -translate-y-1/2 flex items-center gap-3.5 text-left cursor-pointer focus:outline-none"
              >
                {/* Concentric Radar Rings */}
                <span className="relative flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center">
                  <span
                    className={`absolute inset-0 rounded-full border transition-all duration-500 ${
                      isActive
                        ? "border-[#1E37CC]/55 scale-110"
                        : "border-[#0C132E]/20 scale-95 group-hover:border-[#1E37CC]/40"
                    }`}
                  />
                  <span
                    className={`absolute inset-2 rounded-full border transition-all duration-500 ${
                      isActive
                        ? "border-[#1E37CC]/75 scale-105"
                        : "border-[#0C132E]/15"
                    }`}
                  />
                  <span
                    className={`relative h-2.5 w-2.5 rounded-full transition-colors duration-300 ${
                      isActive ? "bg-[#1E37CC] shadow-[0_0_12px_rgba(30,55,204,0.8)]" : "bg-[#0C132E]/75"
                    }`}
                  />
                </span>

                {/* Crisp Uppercase Technical Action Label */}
                <span
                  className={`whitespace-pre-line font-sans text-[10px] sm:text-xs font-medium tracking-[0.06em] uppercase leading-snug transition-all duration-500 ${
                    isActive
                      ? "text-[#0C132E] opacity-100"
                      : "text-[#0C132E]/40 group-hover:text-[#0C132E]/75"
                  }`}
                >
                  {node.label}
                </span>
              </button>
            );
          })}

          {/* Gliding Royal Cobalt AI Sparkle Cursor */}
          <div
            ref={sparkRef}
            style={{ left: "30%", top: "51%" }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#1E37CC] text-white shadow-[0_0_24px_rgba(30,55,204,0.65)] ring-4 ring-white/70"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Quiet Platform Strip */}
        <div className="mt-8 pt-7 border-t border-[#EAE6DA] text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A5268]/70">
            Connected across your entire creator stack
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5">
            {TRUST_LOGOS.map((item) => (
              <span
                key={item}
                className="text-xs sm:text-sm font-semibold tracking-tight text-[#0C132E]/65"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
