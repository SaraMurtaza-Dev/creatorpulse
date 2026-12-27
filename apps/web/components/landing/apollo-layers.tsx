"use client";

import { Database, Sparkles, Send, Layers, ShieldCheck, Gauge, CheckCircle2 } from "lucide-react";

const THREE_LAYERS = [
  {
    title: "Data",
    description:
      "Live YouTube Data API v3 stats, bulk Instagram & TikTok CSV rosters, and Linktree contact extraction — unified in one place.",
    icon: Database,
    tags: ["YouTube API v3", "CSV Import", "Web Parser"],
  },
  {
    title: "Intelligence",
    description:
      "AI analyzes your campaign brief and each creator's recent videos to score Brand-Fit, draft 3-step pitches, and classify replies.",
    icon: Sparkles,
    tags: ["Brand-Fit AI", "3-Step Copywriter", "Reply Triage"],
  },
  {
    title: "Execution",
    description:
      "Approve every email in the Staging Queue, dispatch via Sandbox or Live SMTP, track 6 CRM stages, and export CSV & PDF reports.",
    icon: Send,
    tags: ["HITL Approval", "6-Stage CRM", "CSV & PDF"],
  },
];

const WHY_CARDS = [
  {
    icon: Layers,
    title: "Built on deep campaign context",
    body: "Every AI score and email sequence is grounded in your product brief, deliverables, offer, and brand tone.",
  },
  {
    icon: Database,
    title: "Powered by live creator data",
    body: "Pull real subscriber counts, topic niches, and recent 5–8 video metrics directly from YouTube Data API v3.",
  },
  {
    icon: Gauge,
    title: "Optimized for sub-second speed",
    body: "Indexed PostgreSQL queries filter 2,100+ creator profiles in under 2ms with non-blocking async AI progress.",
  },
  {
    icon: ShieldCheck,
    title: "Designed for compliance",
    body: "Fernet-encrypted API keys, RBAC governance, Sandbox Mode, immutable audit logs, and 1-click unsubscribe built in.",
  },
];

export function ApolloLayers() {
  return (
    <section id="layers" className="scroll-mt-16 bg-[#F3F0E6] py-20 sm:py-28 border-y border-[#E5E0D2]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-24">
        {/* TOP BLOCK: One system. Three layers. (exact Apollo dashed loop diagram) */}
        <div className="rounded-3xl bg-[#FAF8F2] border border-[#E5E0D2] px-5 sm:px-10 py-14 sm:py-16">
          <div className="mx-auto max-w-xl text-center space-y-3">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#4A5268]">
              How It Works
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.06] text-[#0C132E]">
              One system. Three layers.
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#4A5268] max-w-md mx-auto">
              Data feeds intelligence. Intelligence drives execution. Execution updates your
              pipeline. Every campaign makes the next one smarter.
            </p>
          </div>

          {/* 3 Connected Layer Cards inside Dashed Architectural Frame */}
          <div className="relative mt-12">
            {/* Subtle dashed loop frame on desktop */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute -inset-x-4 -inset-y-5 rounded-3xl border border-dashed border-[#0C132E]/25"
            />

            <div className="relative grid gap-4 lg:grid-cols-3">
              {THREE_LAYERS.map((layer) => {
                const Icon = layer.icon;
                return (
                  <div
                    key={layer.title}
                    className="rounded-2xl bg-white border border-[#E5E0D2] p-7 flex flex-col justify-between gap-7 text-center shadow-2xs"
                  >
                    <div className="space-y-3">
                      <h3 className="font-serif text-2xl font-normal text-[#0C132E]">
                        {layer.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#4A5268]">
                        {layer.description}
                      </p>
                    </div>

                    {/* Clean Minimal Line-Art Center Emblem */}
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[#F3F0E6] border border-[#E5E0D2] text-[#1E37CC]">
                      <Icon className="h-8 w-8 stroke-[1.5]" />
                    </div>

                    {/* Feature Pill Tags */}
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {layer.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-[#F3F0E6] border border-[#E5E0D2] px-2.5 py-1 text-[11px] font-medium text-[#0C132E]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BOTTOM BLOCK: AI that actually executes (4 crisp white cards) */}
        <div className="space-y-12">
          <div className="mx-auto max-w-xl text-center space-y-3">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#4A5268]">
              Why CreatorPulse AI
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.06] text-[#0C132E]">
              AI that actually executes
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#4A5268] max-w-md mx-auto">
              Generic AI talks about influencer marketing. CreatorPulse runs your discovery,
              scoring, outreach, and triage — with you in control.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl bg-white border border-[#E5E0D2] p-6 space-y-3 shadow-2xs"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8ECFA] text-[#1E37CC]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-semibold tracking-tight text-[#0C132E]">
                    {card.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#4A5268]">{card.body}</p>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center">
            <span className="inline-flex items-center gap-2 text-xs text-[#4A5268]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1E37CC]" />
              <span>All 11 SRS Functional Requirements &amp; Non-Functional Benchmarks verified</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
