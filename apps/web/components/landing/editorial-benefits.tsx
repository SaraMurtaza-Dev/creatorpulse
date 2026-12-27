"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  Layers,
  Sparkles,
  Zap,
  ShieldCheck,
  Inbox,
  FileBarChart2,
  ArrowRight,
  Users,
  Gauge,
  CheckCircle2,
  GitBranch,
} from "lucide-react";

const BENEFITS = [
  {
    icon: Layers,
    title: "All-in-one creator workspace",
    body: "Unite multi-platform creator discovery, Brand-Fit scoring, 3-step cold outreach, and reply triage in one calm workspace instead of juggling spreadsheets.",
  },
  {
    icon: Sparkles,
    title: "Transparent AI Brand-Fit scores",
    body: "Every creator receives a clear 0–100% alignment score backed by real YouTube video titles, engagement authenticity, strengths, and honest watch-outs.",
  },
  {
    icon: Zap,
    title: "Sub-second multi-filter search",
    body: "Filter thousands of YouTube, Instagram, and TikTok profiles by niche, country, follower range, and engagement rate in under a second.",
  },
  {
    icon: ShieldCheck,
    title: "Human-in-the-loop safety & compliance",
    body: "Every AI-drafted email stays in Pending Approval until you edit or launch it — with encrypted API keys, Sandbox Mode, and 1-click unsubscribe built in.",
  },
  {
    icon: Inbox,
    title: "Autonomous 6-stage reply triage",
    body: "Incoming creator replies are automatically classified by intent and synced straight into your CRM pipeline from Assigned to Onboarded.",
  },
  {
    icon: FileBarChart2,
    title: "Instant CSV & PDF executive reports",
    body: "Track funnel conversion rates, sentiment distribution, and campaign ROI in real time, then export boardroom-ready CSV or PDF summaries in one click.",
  },
];

const METRICS = [
  {
    icon: Users,
    value: "2,100+",
    label: "Indexed creator profiles ready for instant multi-criteria filtering",
  },
  {
    icon: Gauge,
    value: "1.8 ms",
    label: "Median database query latency across multi-filter creator searches",
  },
  {
    icon: CheckCircle2,
    value: "100%",
    label: "Human-approved outreach with zero unreviewed automated sends",
  },
  {
    icon: GitBranch,
    value: "6 stages",
    label: "End-to-end CRM pipeline from discovery to signed creator deal",
  },
];

export function EditorialBenefits() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            el.querySelectorAll(".benefit-item"),
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out" }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sectionRef} className="bg-[#F3F0E6]">
      {/* SECTION 3: Open 3x2 Swiss Editorial Benefits Grid (no boxy cards) */}
      <section id="benefits" className="scroll-mt-16 py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.035em] leading-[1.12] text-[#0C132E]">
              Discover the benefits that make CreatorPulse your team&apos;s favorite workspace
            </h2>
          </div>

          <div className="mt-14 grid gap-x-10 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="benefit-item space-y-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8ECFA] text-[#1E37CC]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[#0C132E]">
                    {item.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[#0C132E]/65">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Centered Quiet Mini-CTA (matches reference mid-page CTA) */}
          <div className="mt-16 pt-10 border-t border-[#E5E0D2] text-center space-y-3.5">
            <p className="text-xs font-medium text-[#0C132E]/75">
              Ready to launch your next creator campaign in minutes?
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-stone-500">
              <div className="flex -space-x-1.5">
                {["SM", "AD", "ML"].map((ini, idx) => (
                  <span
                    key={ini}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white ring-2 ring-[#F3F0E6] ${
                      idx === 1 ? "bg-[#0C132E]" : "bg-[#1E37CC]"
                    }`}
                  >
                    {ini}
                  </span>
                ))}
              </div>
              <span>Sandbox Mode ready · No credit card needed</span>
            </div>
            <div className="pt-1">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#0C132E] pl-5 pr-2 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-[#141E46]"
              >
                <span>Create free workspace</span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1E37CC] text-white">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Open 4-Column Big-Number Editorial Metrics Strip */}
      <section id="metrics" className="scroll-mt-16 py-16 sm:py-24 border-t border-[#E5E0D2]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-lg text-center">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-[1.15] text-[#0C132E]">
              Engineered for speed, scale, and human control
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
            {METRICS.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.value} className="space-y-2">
                  <Icon className="h-4 w-4 text-[#1E37CC]" />
                  <p className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-[#0C132E] tabular-nums">
                    {m.value}
                  </p>
                  <p className="text-xs leading-relaxed text-[#0C132E]/60">
                    {m.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <a
              href="#workflow"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#0C132E] hover:text-[#1E37CC] transition-colors"
            >
              <span>See the full 5-step workflow</span>
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E37CC] text-white">
                <ArrowRight className="h-3 w-3" />
              </span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
