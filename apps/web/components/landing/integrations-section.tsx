"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  Youtube,
  FileSpreadsheet,
  Sparkles,
  Mail,
  FlaskConical,
  Download,
} from "lucide-react";
import { Logo } from "@/components/dashboard/logo";

const INTEGRATIONS = [
  {
    icon: Youtube,
    name: "YouTube",
    tag: "Live Sync",
    desc: "Pull fresh subscriber counts, channel bios, and latest videos with one click.",
    iconStyle: "bg-rose-50 text-rose-600 border-rose-200/80",
    dot: "bg-emerald-500",
  },
  {
    icon: FileSpreadsheet,
    name: "Instagram & TikTok CSV",
    tag: "Bulk Upload",
    desc: "Upload your creator spreadsheets, preview 10 rows, and skip duplicates automatically.",
    iconStyle: "bg-amber-50 text-amber-700 border-amber-200/80",
    dot: "bg-emerald-500",
  },
  {
    icon: Sparkles,
    name: "OpenAI",
    tag: "AI Engine",
    desc: "Powers Brand-Fit scoring, tailored 3-step email drafts, and smart reply sorting.",
    iconStyle: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
  },
  {
    icon: Mail,
    name: "Gmail, SMTP & Resend",
    tag: "Email Delivery",
    desc: "Send outreach from your own email address with built-in 1-click unsubscribe.",
    iconStyle: "bg-sky-50 text-sky-700 border-sky-200/80",
    dot: "bg-emerald-500",
  },
  {
    icon: FlaskConical,
    name: "Safe Test Mode",
    tag: "Built-In",
    desc: "Practice your full campaign and reply flow safely without sending real emails.",
    iconStyle: "bg-[#E8ECFA] text-[#1E37CC] border-[#C7D2F8]",
    dot: "bg-[#1E37CC]",
  },
  {
    icon: Download,
    name: "CSV & PDF Exports",
    tag: "Built-In",
    desc: "Download clean campaign summaries and reply logs for your team in one click.",
    iconStyle: "bg-stone-100 text-stone-800 border-stone-200",
    dot: "bg-stone-800",
  },
];

export function IntegrationsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            el.querySelectorAll(".integration-cell"),
            { y: 18 },
            { y: 0, duration: 0.55, stagger: 0.05, ease: "power3.out", clearProps: "transform" }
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
      id="integrations"
      className="scroll-mt-16 bg-[#FAF8F2] py-24 sm:py-28 border-t border-stone-200/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Hub Emblem + Stem */}
        <div className="mx-auto max-w-2xl text-center space-y-4">
          <div className="inline-flex flex-col items-center">
            <div className="h-12 w-12 rounded-2xl shadow-md ring-4 ring-[#F3F0E6]">
              <Logo />
            </div>
            <div aria-hidden="true" className="h-5 w-px bg-stone-200 mt-2" />
          </div>
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-[#F3F0E6] px-3.5 py-1 text-xs font-medium text-stone-700">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E37CC]" />
              Integrations
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.038em] leading-[1.06] text-[#0C132E]">
            Connects cleanly with the tools you already use.
          </h2>
          <p className="text-sm sm:text-base text-stone-600">
            Plug in your own keys safely in Settings, or start immediately in Safe Test Mode.
          </p>
        </div>

        {/* Architectural 1px Hairline Matrix (Stripe / Vercel Craft) */}
        <div className="mt-14 rounded-[28px] border border-stone-200/90 bg-white overflow-hidden shadow-[0_24px_60px_-34px_rgba(28,25,23,0.16)]">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0">
            {INTEGRATIONS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className={`integration-cell group p-7 sm:p-8 space-y-4 transition-colors hover:bg-[#F3F0E6] border-stone-200/80 ${
                    idx < 3 ? "lg:border-b" : ""
                  } ${idx % 3 !== 2 ? "lg:border-r" : ""} ${
                    idx % 2 === 0 ? "sm:border-r lg:border-r" : ""
                  } ${idx < 4 ? "sm:border-b lg:border-b-0" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl border shadow-2xs transition-transform duration-300 group-hover:scale-105 ${item.iconStyle}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F0E6] border border-stone-200/80 px-3 py-1 text-[11px] font-medium text-stone-600">
                      <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                      {item.tag}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold tracking-[-0.015em] text-[#0C132E]">
                      {item.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-stone-600">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
