"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const STATS = [
  { value: "10 hrs", label: "Saved every week on creator research", note: "Zero manual spreadsheets" },
  { value: "3.4x", label: "Higher creator reply rate", note: "Real video personalization" },
  { value: "100%", label: "Emails approved by you first", note: "Safe Test Mode included" },
];

export function GovernanceStrip() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            el.querySelectorAll(".impact-cell"),
            { y: 18 },
            { y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", clearProps: "transform" }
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
      className="bg-[#FAF9F7] py-20 sm:py-24 border-t border-stone-200/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-stone-200/90 bg-white overflow-hidden shadow-[0_18px_50px_-30px_rgba(28,25,23,0.14)] grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200/80">
          {STATS.map((s) => (
            <div key={s.label} className="impact-cell p-8 sm:p-10 text-center space-y-2">
              <span className="inline-block h-1 w-8 rounded-full bg-[#D19A9A]/70 mb-1" />
              <p className="text-4xl sm:text-5xl font-medium tracking-[-0.04em] text-stone-950">
                {s.value}
              </p>
              <p className="text-sm font-medium text-stone-800">{s.label}</p>
              <p className="text-xs text-stone-400">{s.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
