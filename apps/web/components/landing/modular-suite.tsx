"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowRight, Sparkles } from "lucide-react";

const SUITE_CARDS = [
  {
    eyebrow: "DISCOVERY & BRAND-FIT",
    title: "Find creators who genuinely fit your brand",
    href: "/signup",
    bg: "bg-[#1E37CC]",
    text: "text-white",
    eyebrowColor: "text-[#B8C7FF]",
    strokeColor: "#4D6BFF",
    strokePath:
      "M -20 120 C 30 220, 75 245, 110 135 L 155 245 L 215 110 C 245 210, 295 230, 340 125",
  },
  {
    eyebrow: "AI OUTREACH & APPROVAL",
    title: "Streamline personal 3-step email sequences",
    href: "/signup",
    bg: "bg-[#0C132E]",
    text: "text-white",
    eyebrowColor: "text-[#8FA4FF]",
    strokeColor: "#263B9E",
    strokePath:
      "M -15 240 L 45 105 L 105 245 L 165 115 L 220 240 L 295 95",
  },
  {
    eyebrow: "TRIAGE & REPORTING",
    title: "Scale partnerships with autonomous reply triage",
    href: "#workflow",
    bg: "bg-[#8FA6FF]",
    text: "text-[#0C132E]",
    eyebrowColor: "text-[#0C132E]/70",
    strokeColor: "#1E37CC",
    strokePath:
      "M 10 245 C 55 150, 95 240, 145 125 L 195 240 L 265 105 L 330 210",
  },
];

export function ModularSuite() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            el.querySelectorAll(".suite-card"),
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: "power3.out" }
          );

          el.querySelectorAll<SVGPathElement>(".suite-bg-stroke").forEach((path, idx) => {
            const len = path.getTotalLength();
            gsap.fromTo(
              path,
              { strokeDasharray: len, strokeDashoffset: len },
              {
                strokeDashoffset: 0,
                duration: 1.1,
                delay: 0.15 + idx * 0.12,
                ease: "power2.out",
              }
            );
          });

          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="suite"
      className="relative scroll-mt-16 bg-[#F3F0E6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-xl text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E37CC]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>What We Do</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.035em] leading-[1.12] text-[#0C132E]">
            A modular AI suite to accelerate creator partnerships
          </h2>
        </div>

        {/* 3 Bold Color-Blocked Graphic Cards */}
        <div className="mt-10 sm:mt-12 grid gap-5 md:grid-cols-3">
          {SUITE_CARDS.map((card) => (
            <Link
              key={card.eyebrow}
              href={card.href}
              className={`suite-card group relative overflow-hidden rounded-2xl ${card.bg} ${card.text} p-7 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between shadow-sm transition-transform duration-300 hover:-translate-y-1`}
            >
              {/* Giant Expressive Background Line-Art Ribbon */}
              <svg
                viewBox="0 0 320 260"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] w-full opacity-55 transition-transform duration-500 group-hover:scale-105"
                preserveAspectRatio="none"
              >
                <path
                  className="suite-bg-stroke"
                  d={card.strokePath}
                  stroke={card.strokeColor}
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Top Editorial Copy */}
              <div className="relative z-10 space-y-2.5 max-w-[240px]">
                <p
                  className={`text-[10px] font-bold uppercase tracking-[0.16em] ${card.eyebrowColor}`}
                >
                  {card.eyebrow}
                </p>
                <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] leading-[1.2]">
                  {card.title}
                </h3>
              </div>

              {/* Bottom-Left Crisp White Action Pill */}
              <div className="relative z-10 pt-6">
                <span className="inline-flex items-center gap-2 rounded-lg bg-white pl-3.5 pr-2 py-1.5 text-xs font-semibold text-[#0C132E] shadow-sm transition-all group-hover:gap-3">
                  <span>Discover</span>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F3F0E6] text-[#1E37CC]">
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
