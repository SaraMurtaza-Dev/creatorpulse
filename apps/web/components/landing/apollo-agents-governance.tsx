"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Plus, Minus, ArrowRight, ShieldCheck } from "lucide-react";

const AGENT_ITEMS = [
  {
    title: "Creator Discovery",
    body: "Filters 2,100+ YouTube, Instagram, and TikTok profiles in under 2ms and enriches live YouTube channel stats & recent videos on demand.",
    status: "Live YouTube Sync · 1.8 ms",
  },
  {
    title: "Brand-Fit Scoring",
    body: "Audits recent creator uploads against your campaign brief to output a 0–100% score, authenticity check, pros, and honest watch-outs.",
    status: "GPT-4o-mini + Rubric Fallback",
  },
  {
    title: "Sequence Creation",
    body: "Drafts personalized 3-step cold emails (Initial Pitch, Value Follow-Up, Final Bump) staged in Pending Approval with 1-click unsubscribe.",
    status: "Human-in-the-Loop Gate Active",
  },
  {
    title: "Reply Triage & CRM",
    body: "Classifies incoming creator replies by intent (Interested, Rate Inquiry, Not Interested, Out of Office) and updates your 6-stage CRM automatically.",
    status: "6-Stage Pipeline Synced",
  },
];

const GOVERNANCE_BADGES = [
  { code: "RBAC", label: "Role Access" },
  { code: "AES", label: "Fernet Keys" },
  { code: "HITL", label: "Approval Gate" },
  { code: "UNSUB", label: "1-Click Opt-Out" },
  { code: "SAFE", label: "Sandbox Mode" },
  { code: "AUDIT", label: "Event Logs" },
  { code: "NFR-01", label: "< 1s Latency" },
  { code: "EXPORT", label: "CSV & PDF" },
];

const ROLE_CARDS = [
  {
    role: "CAMPAIGN MANAGER",
    name: "Discovery & Outreach",
    detail: "Filter creators, assign briefs, and approve 3-step pitches",
    tag: "FR-04 → FR-09",
  },
  {
    role: "SYSTEM ADMIN",
    name: "Governance & Keys",
    detail: "Manage RBAC users, encrypted API keys, CSV imports & audit logs",
    tag: "FR-01 → FR-03",
  },
  {
    role: "INBOX & TRIAGE",
    name: "Autonomous Replies",
    detail: "Classify sentiment, flag manual reviews, and track 6 CRM stages",
    tag: "FR-10",
  },
  {
    role: "EXECUTIVE ANALYTICS",
    name: "Boardroom Reports",
    detail: "Real-time funnel conversion charts with 1-click CSV & PDF export",
    tag: "FR-11",
  },
];

export function ApolloAgentsGovernance() {
  const router = useRouter();
  const [openIdx, setOpenIdx] = useState<number>(0);
  const [ctaEmail, setCtaEmail] = useState("");
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!orbRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(".cobalt-orb-spin", {
        rotate: 360,
        duration: 28,
        repeat: -1,
        ease: "none",
      });
    }, orbRef);
    return () => ctx.revert();
  }, []);

  const handleCtaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = ctaEmail.trim();
    router.push(cleaned ? `/signup?email=${encodeURIComponent(cleaned)}` : "/signup");
  };

  return (
    <div className="bg-[#FDFCF8]">
      {/* SECTION A: Agents that work your pipeline 24/7 + Luminous Cobalt Orb */}
      <section id="agents" className="scroll-mt-16 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid items-center gap-12 lg:grid-cols-12">
          {/* Left Accordion */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#4A5268]">
                CreatorPulse AI Agents
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.08] text-[#0C132E]">
                Agents that work your pipeline 24/7
              </h2>
            </div>

            <div className="divide-y divide-[#E5E0D2] border-y border-[#E5E0D2]">
              {AGENT_ITEMS.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div key={item.title} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(idx)}
                      className="flex w-full items-center justify-between text-left cursor-pointer"
                    >
                      <span
                        className={`text-sm sm:text-base transition-colors ${
                          isOpen ? "font-semibold text-[#1E37CC]" : "font-medium text-[#0C132E]"
                        }`}
                      >
                        {item.title}
                      </span>
                      {isOpen ? (
                        <Minus className="h-4 w-4 text-[#1E37CC]" />
                      ) : (
                        <Plus className="h-4 w-4 text-[#4A5268]" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#4A5268] pr-6">
                        {item.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C132E] hover:text-[#1E37CC] transition-colors"
            >
              <span>Explore CreatorPulse agents</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Right Luminous Cobalt & Periwinkle Glass Orb (exact Apollo iridescent sphere in our palette) */}
          <div ref={orbRef} className="lg:col-span-6 flex items-center justify-center">
            <div className="relative h-[300px] w-[300px] sm:h-[360px] sm:w-[360px] rounded-full overflow-hidden shadow-[0_30px_80px_-25px_rgba(30,55,204,0.35)] border border-[#DCE3FF]">
              <div
                className="cobalt-orb-spin absolute -inset-12"
                style={{
                  background:
                    "conic-gradient(from 40deg at 50% 50%, #F3F0E6 0deg, #9EB0FF 70deg, #1E37CC 150deg, #5E7BFF 220deg, #D8E0FF 290deg, #F3F0E6 360deg)",
                  filter: "blur(24px)",
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.65)_0%,transparent_55%)]"
              />

              {/* Floating Live Agent Pill inside Orb */}
              <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[82%] rounded-full bg-white/90 backdrop-blur-md border border-white px-4 py-2 shadow-sm flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0C132E] truncate">
                  <span className="h-2 w-2 rounded-full bg-[#1E37CC] animate-pulse shrink-0" />
                  {AGENT_ITEMS[openIdx].title}
                </span>
                <span className="font-mono text-[10px] text-[#4A5268] shrink-0">Active</span>
              </div>

              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[78%] rounded-xl bg-[#0C132E]/90 backdrop-blur-md px-4 py-2.5 text-center text-white shadow-lg border border-white/15">
                <p className="font-mono text-[11px] text-[#B8C7FF]">
                  {AGENT_ITEMS[openIdx].status}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: Enterprise Governance + 8 Compliance Badges */}
      <section
        id="governance"
        className="scroll-mt-16 py-20 sm:py-24 border-t border-[#EAE6DA]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#4A5268]">
                Built for Governance
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.06] text-[#0C132E]">
                Don&apos;t change your workflow. Just add CreatorPulse.
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-[#4A5268] max-w-sm">
                CreatorPulse is transparent by design — encrypted credentials, strict role access,
                and human approval before any creator receives an email.
              </p>
              <div className="pt-1">
                <Link
                  href="/signup"
                  className="inline-flex items-center rounded-lg border border-[#0C132E] px-4 py-2 text-xs font-medium text-[#0C132E] hover:bg-[#0C132E] hover:text-white transition-colors"
                >
                  Explore Governance &amp; Security
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E5E0D2] border-y border-[#E5E0D2]">
              {[
                {
                  title: "Stay in control",
                  body: "Role-Based Access Control (Admin vs. Campaign Manager), active/deactivated account guards, and human-in-the-loop approval gates.",
                },
                {
                  title: "Stay secure",
                  body: "Fernet symmetric encryption at rest for YouTube, OpenAI, and SMTP keys, bcrypt password hashing, and SSRF-safe web parsing.",
                },
                {
                  title: "Stay compliant",
                  body: "Built-in 1-click unsubscribe links & List-Unsubscribe headers on every sequence, Sandbox Mode testing, and immutable audit logs.",
                },
              ].map((row) => (
                <div key={row.title} className="py-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#0C132E]">{row.title}</h3>
                    <ShieldCheck className="h-4 w-4 text-[#1E37CC]" />
                  </div>
                  <p className="text-xs leading-relaxed text-[#4A5268]">{row.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Crisp Architectural Compliance Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {GOVERNANCE_BADGES.map((b) => (
              <div
                key={b.code}
                className="rounded-xl bg-[#F3F0E6] border border-[#E5E0D2] p-3.5 text-center space-y-2"
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#0C132E]/20 bg-white font-mono text-[10px] font-bold text-[#0C132E]">
                  {b.code}
                </div>
                <p className="text-[10.5px] font-medium text-[#4A5268]">{b.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION C: Big Metric + 4 Workspace Role Cards */}
      <section className="py-20 sm:py-24 border-t border-[#EAE6DA]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-sm space-y-2">
              <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.1] text-[#0C132E]">
                Built for high-velocity creator teams
              </h2>
              <p className="text-xs leading-relaxed text-[#4A5268]">
                Benchmarked for sub-second discovery across thousands of indexed profiles and 10+
                concurrent campaign managers.
              </p>
            </div>
            <p className="font-serif text-6xl sm:text-8xl font-normal tracking-[-0.04em] leading-none text-[#0C132E] tabular-nums">
              2,100<span className="text-[#1E37CC]">+</span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_CARDS.map((card) => (
              <div
                key={card.role}
                className="rounded-xl border border-[#E5E0D2] bg-[#FAF8F2] p-5 flex flex-col justify-between gap-6"
              >
                <div className="space-y-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E37CC]">
                    {card.role}
                  </p>
                  <h3 className="text-base font-semibold text-[#0C132E]">{card.name}</h3>
                  <p className="text-xs leading-relaxed text-[#4A5268]">{card.detail}</p>
                </div>
                <p className="font-mono text-[11px] font-semibold text-[#0C132E]/60 pt-3 border-t border-[#E5E0D2]">
                  {card.tag}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION D: Luminous Royal Cobalt & Periwinkle Mesh CTA Banner (replaces Apollo yellow banner) */}
      <section className="px-3 sm:px-5 lg:px-6 pb-10">
        <div
          className="mx-auto max-w-6xl rounded-3xl overflow-hidden p-8 sm:p-14 text-white shadow-xl border border-[#1E37CC]/20"
          style={{
            background:
              "radial-gradient(circle at 82% 24%, #8FA6FF 0%, #3B5BFF 38%, #1E37CC 68%, #0C132E 100%)",
          }}
        >
          <div className="max-w-lg space-y-5">
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.06] text-white">
              It&apos;s time to run creator outreach like a system, not a set of tools
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-white/80">
              Finally, everything your team needs to discover, score, approve, and partner with
              creators — connected. Ready to get started?
            </p>

            <form onSubmit={handleCtaSubmit} className="space-y-2.5 max-w-md pt-1">
              <input
                type="email"
                value={ctaEmail}
                onChange={(e) => setCtaEmail(e.target.value)}
                placeholder="Enter work email"
                aria-label="Work email"
                className="h-11 w-full rounded-lg bg-white px-4 text-sm text-[#0C132E] placeholder:text-[#4A5268]/65 focus:outline-none focus:ring-2 focus:ring-white/60"
              />
              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-[#0C132E] text-sm font-semibold text-white transition-colors hover:bg-[#141E46] cursor-pointer"
              >
                Get started for free
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
