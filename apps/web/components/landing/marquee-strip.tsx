"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const ITEMS = [
  "FIND CREATORS IN SECONDS",
  "LIVE YOUTUBE CHANNEL DATA",
  "INSTANT BRAND-FIT SCORES",
  "PERSONALIZED 3-STEP EMAILS",
  "YOU APPROVE BEFORE SENDING",
  "AUTOMATIC REPLY SORTING",
  "ONE-CLICK UNSUBSCRIBE",
  "CLEAR CAMPAIGN REPORTS",
];

export function MarqueeStrip() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!trackRef.current) return;
      gsap.to(trackRef.current, {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1,
      });
    }, trackRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-[#0F1911] py-4 select-none">
      <div ref={trackRef} className="flex w-max items-center gap-8 whitespace-nowrap">
        {[...ITEMS, ...ITEMS].map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="font-mono text-[11px] tracking-[0.22em] text-zinc-400">
              {item}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#E59238]" />
          </div>
        ))}
      </div>
    </div>
  );
}
