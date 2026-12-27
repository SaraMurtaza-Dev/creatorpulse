"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function IgniteMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      gsap.to(track, {
        xPercent: -50,
        duration: 24,
        repeat: -1,
        ease: "none",
      });
    }, trackRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      aria-label="CreatorPulse AI brand statement"
      className="relative overflow-hidden bg-[#0C132E] text-white py-20 sm:py-28 border-t border-white/10"
    >
      {/* Subtle Cobalt Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[240px] w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(30,55,204,0.28)_0%,transparent_70%)] blur-3xl"
      />

      {/* Oversized Editorial Marquee */}
      <div className="relative overflow-hidden">
        <div ref={trackRef} className="flex w-max items-baseline whitespace-nowrap will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-baseline">
              <span className="text-[3.5rem] sm:text-[6rem] lg:text-[7.5rem] font-medium tracking-[-0.045em] leading-none text-white pr-12">
                Designed to Ignite Creator Partnerships
                <sup className="text-[#5E7BFF] text-[0.55em] ml-1">*</sup>
              </span>
              <span className="text-[3.5rem] sm:text-[6rem] lg:text-[7.5rem] font-medium tracking-[-0.045em] leading-none text-white/25 pr-12">
                Find · Score · Approve · Partner
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Quiet Right-Aligned Footnote (matches reference *) */}
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-6 flex justify-end">
        <p className="text-xs text-slate-400">
          *Built to spark authentic, human-approved creator partnerships at scale.
        </p>
      </div>
    </section>
  );
}
