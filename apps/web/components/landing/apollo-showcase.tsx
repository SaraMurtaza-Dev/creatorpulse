"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  Search,
  Sparkles,
  Mail,
  Database,
  CheckCircle2,
  Youtube,
  Instagram,
  Music2,
  SlidersHorizontal,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

export function ApolloShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const rows = el.querySelectorAll(".showcase-row");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.fromTo(
              entry.target,
              { y: 24, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }
            );
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    rows.forEach((r) => observer.observe(r));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="platform" className="scroll-mt-16 bg-[#FDFCF8] py-20 sm:py-28">
      <div ref={containerRef} className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-24 sm:space-y-32">
        {/* ROW 1: Visual Left, Text Right — Run creator outreach, your way */}
        <div className="showcase-row grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl bg-[#F3F0E6] border border-[#E5E0D2] p-6 sm:p-8">
            {/* Mock Browser Card */}
            <div className="rounded-xl bg-white border border-[#E5E0D2] shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#EAE6DA] bg-[#FAF8F2]">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#D8D2C2]" />
                  <span className="h-2 w-2 rounded-full bg-[#D8D2C2]" />
                  <span className="h-2 w-2 rounded-full bg-[#D8D2C2]" />
                </div>
                <span className="font-mono text-[10px] text-[#4A5268]">Creator Profile</span>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0C132E]">Maya Lin Skincare</p>
                    <p className="text-xs text-[#4A5268]">YouTube · Clean Skincare · 148K subs</p>
                  </div>
                  <span className="rounded-full bg-[#E8ECFA] px-2.5 py-1 text-[11px] font-semibold text-[#1E37CC]">
                    94% Brand-Fit
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Assign", icon: Search, primary: true },
                    { label: "Score AI", icon: Sparkles, primary: false },
                    { label: "3-Step Mail", icon: Mail, primary: false },
                  ].map((a) => (
                    <div
                      key={a.label}
                      className={`rounded-lg border p-2.5 text-center space-y-1 ${
                        a.primary
                          ? "bg-[#1E37CC] border-[#1E37CC] text-white"
                          : "bg-[#FAF8F2] border-[#E5E0D2] text-[#0C132E]"
                      }`}
                    >
                      <a.icon className="h-3.5 w-3.5 mx-auto" />
                      <p className="text-[10px] font-medium">{a.label}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg bg-[#FAF8F2] border border-[#EAE6DA] p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#4A5268]">Business Email</span>
                    <span className="font-mono text-[#0C132E]">collab@mayalin.co</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4A5268]">Avg Engagement</span>
                    <span className="font-mono font-semibold text-[#1E37CC]">6.4% ER</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Cobalt Integrations Ribbon (replaces Apollo yellow pill bar) */}
            <div className="mt-4 rounded-xl bg-gradient-to-r from-[#1E37CC] via-[#3B5BFF] to-[#7C94FF] p-2.5 flex items-center justify-between gap-2 text-white shadow-sm">
              <span className="pl-2 font-mono text-[10px] uppercase tracking-wider font-semibold">
                Integrations
              </span>
              <div className="flex items-center gap-1.5">
                {[Youtube, Instagram, Music2, Sparkles, Mail].map((Icon, i) => (
                  <span
                    key={i}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0C132E] shadow-2xs"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#1E37CC]" />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-6 space-y-6">
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.1] text-[#0C132E]">
              Run creator outreach, your way
            </h2>
            <p className="text-sm leading-relaxed text-[#4A5268] max-w-md">
              Run your full creator pipeline inside CreatorPulse, or import existing Instagram &amp;
              TikTok CSV rosters. Either way, every creator stays synced and enriched.
            </p>
            <ul className="space-y-3 pt-2 text-xs sm:text-[13px] text-[#4A5268]">
              <li className="flex items-start gap-2.5">
                <Search className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium underline underline-offset-2">
                    Discovery Hub
                  </strong>{" "}
                  for sub-second multi-criteria filtering across 2,100+ profiles
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Youtube className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium underline underline-offset-2">
                    Live YouTube Enrichment
                  </strong>{" "}
                  pulling real channel bios, topics, and recent video metrics
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium underline underline-offset-2">
                    SMTP &amp; Sandbox Mode
                  </strong>{" "}
                  so you can test or send live from your own brand inbox
                </span>
              </li>
            </ul>
            <div>
              <Link
                href="/signup"
                className="inline-flex items-center rounded-lg border border-[#0C132E] px-4 py-2 text-xs font-medium text-[#0C132E] hover:bg-[#0C132E] hover:text-white transition-colors"
              >
                Explore Discovery Hub
              </Link>
            </div>
          </div>
        </div>

        {/* ROW 2: Text Left, Visual Right — Give every team the same source of truth */}
        <div className="showcase-row grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:pr-6 space-y-6 order-2 lg:order-1">
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.1] text-[#0C132E]">
              Give every campaign the same source of truth
            </h2>
            <p className="text-sm leading-relaxed text-[#4A5268] max-w-md">
              Turn fragmented spreadsheets and DMs into a single, complete view of every creator
              and campaign — so your team always works from the same picture.
            </p>
            <ul className="space-y-3 pt-2 text-xs sm:text-[13px] text-[#4A5268]">
              <li className="flex items-start gap-2.5">
                <Database className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium underline underline-offset-2">
                    Unified Creator Profiles
                  </strong>{" "}
                  combining live stats, recent uploads, and outreach history
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <SlidersHorizontal className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium">Campaign Briefs</strong> storing
                  product details, deliverables, compensation, and AI tone
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <BarChart3 className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium">6-Stage CRM Pipeline</strong>{" "}
                  automatically advancing creators from Assigned to Onboarded
                </span>
              </li>
            </ul>
            <div>
              <Link
                href="/signup"
                className="inline-flex items-center rounded-lg border border-[#0C132E] px-4 py-2 text-xs font-medium text-[#0C132E] hover:bg-[#0C132E] hover:text-white transition-colors"
              >
                Explore Campaign Briefs
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-[#F3F0E6] border border-[#E5E0D2] p-6 sm:p-8 order-1 lg:order-2">
            <div className="mx-auto max-w-sm space-y-3">
              {/* Top Connected Sources Strip */}
              <div className="rounded-xl bg-white border border-[#E5E0D2] px-4 py-2.5 flex items-center justify-between shadow-2xs">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#4A5268]">
                  Connected Sources
                </span>
                <div className="flex items-center gap-1.5">
                  {[Youtube, Instagram, Music2, Database].map((Icon, i) => (
                    <span
                      key={i}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#F3F0E6] text-[#0C132E]"
                    >
                      <Icon className="h-3 w-3 text-[#1E37CC]" />
                    </span>
                  ))}
                </div>
              </div>

              {/* Synced Unified Data Card */}
              <div className="rounded-xl bg-white border border-[#E5E0D2] shadow-md overflow-hidden">
                <div className="p-5 space-y-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#4A5268]">
                    Unified Data
                  </p>
                  {[
                    { name: "YouTube Data API v3", status: "SYNCED" },
                    { name: "Multi-Platform CSV", status: "SYNCED" },
                    { name: "6-Stage CRM Pipeline", status: "SYNCED" },
                  ].map((s) => (
                    <div
                      key={s.name}
                      className="flex items-center justify-between text-xs py-1 border-b border-[#F3F0E6] last:border-0"
                    >
                      <span className="font-medium text-[#0C132E]">{s.name}</span>
                      <span className="rounded bg-[#E8ECFA] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#1E37CC]">
                        {s.status}
                      </span>
                    </div>
                  ))}

                  <div className="mt-3 rounded-lg bg-[#FAF8F2] border border-[#EAE6DA] p-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#0C132E]">Winter Serum Launch</span>
                      <span className="rounded-full bg-[#1E37CC] px-2 py-0.5 text-[10px] font-medium text-white">
                        LIVE
                      </span>
                    </div>
                    <div className="flex justify-between text-[#4A5268]">
                      <span>Matched Creators</span>
                      <span className="font-mono text-[#0C132E]">48 profiles</span>
                    </div>
                    <div className="flex justify-between text-[#4A5268]">
                      <span>Onboarded Deals</span>
                      <span className="font-mono font-semibold text-[#1E37CC]">18 signed</span>
                    </div>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-gradient-to-r from-[#1E37CC] via-[#5E7BFF] to-[#0C132E]" />
              </div>
            </div>
          </div>
        </div>

        {/* ROW 3: Visual Left, Text Right — Let AI handle the busywork */}
        <div className="showcase-row grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl bg-[#F3F0E6] border border-[#E5E0D2] p-6 sm:p-8">
            <div className="mx-auto max-w-sm rounded-2xl bg-white border border-[#E5E0D2] shadow-md overflow-hidden">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#1E37CC] via-[#7C94FF] to-[#1E37CC]" />
              <div className="p-6 text-center space-y-1">
                <Sparkles className="h-5 w-5 text-[#1E37CC] mx-auto" />
                <p className="font-serif text-xl text-[#0C132E]">Done!</p>
                <p className="text-xs text-[#4A5268]">I scored &amp; drafted sequences for 48 creators.</p>
              </div>
              <div className="mx-4 mb-5 rounded-xl bg-[#0C132E] p-4 text-white space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-white/10">
                  <span>Top Brand-Fit Matches</span>
                  <span className="font-mono text-[#9EB0FF]">48 scored</span>
                </div>
                {[
                  { name: "Maya Lin Skincare", tag: "94% Match" },
                  { name: "Dr. Amir Derm", tag: "92% Match" },
                  { name: "Barrier Fixer", tag: "96% Match" },
                ].map((m) => (
                  <div key={m.name} className="flex items-center justify-between text-xs">
                    <span className="text-slate-200">{m.name}</span>
                    <span className="rounded-full bg-[#1E37CC]/45 border border-[#5E7BFF]/40 px-2 py-0.5 text-[10px] font-medium text-[#C5D2FF]">
                      {m.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-6 space-y-6">
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.1] text-[#0C132E]">
              Let AI handle the busywork
            </h2>
            <p className="text-sm leading-relaxed text-[#4A5268] max-w-md">
              CreatorPulse researches real video history, scores Brand-Fit, writes tailored 3-step
              pitches, and classifies replies — prompting you for approval at every key moment.
            </p>
            <ul className="space-y-3 pt-2 text-xs sm:text-[13px] text-[#4A5268]">
              <li className="flex items-start gap-2.5">
                <Sparkles className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium">AI Brand-Fit Rubric</strong>{" "}
                  scoring alignment, authenticity, strengths, and watch-outs
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium">Per-Step Tone Rewrite</strong>{" "}
                  for Initial Pitch, Value Follow-Up, and Final Bump
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#1E37CC] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0C132E] font-medium">Non-Blocking Progress Dock</strong>{" "}
                  running batch AI tasks while you navigate freely
                </span>
              </li>
            </ul>
            <div>
              <Link
                href="/signup"
                className="inline-flex items-center rounded-lg border border-[#0C132E] px-4 py-2 text-xs font-medium text-[#0C132E] hover:bg-[#0C132E] hover:text-white transition-colors"
              >
                Explore AI Intelligence
              </Link>
            </div>
          </div>
        </div>

        {/* ROW 4: Text Left, Visual Right — Build on data you can actually trust */}
        <div className="showcase-row grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:pr-6 space-y-6 order-2 lg:order-1">
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.1] text-[#0C132E]">
              Build on creator data you can actually trust
            </h2>
            <p className="text-sm leading-relaxed text-[#4A5268] max-w-md">
              Give every campaign manager verified, real-time creator metrics — zero synthetic
              filler, duplicate-free CSV imports, and transparent engagement rates.
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-[#1E37CC]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Real YouTube Data API v3 stats + SSRF-safe web &amp; Linktree enrichment</span>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-[#F3F0E6] border border-[#E5E0D2] p-6 sm:p-8 order-1 lg:order-2">
            <div className="rounded-xl bg-white border border-[#E5E0D2] shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-[#EAE6DA] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0C132E]">Creator Directory</span>
                <span className="font-mono text-[10px] text-[#1E37CC] bg-[#E8ECFA] px-2 py-0.5 rounded-full">
                  Live Verified
                </span>
              </div>
              <div className="divide-y divide-[#F3F0E6] text-xs">
                {[
                  { name: "Maya Lin", platform: "YouTube", subs: "148K", er: "6.4%", email: "Verified ✓" },
                  { name: "Sana Glow", platform: "Instagram", subs: "92K", er: "5.9%", email: "Verified ✓" },
                  { name: "Barrier Fixer", platform: "TikTok", subs: "210K", er: "8.3%", email: "Verified ✓" },
                  { name: "Dr. Amir", platform: "YouTube", subs: "312K", er: "5.8%", email: "Verified ✓" },
                ].map((r) => (
                  <div key={r.name} className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-[#0C132E] truncate">{r.name}</p>
                      <p className="text-[10px] text-[#4A5268]">{r.platform}</p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0 font-mono text-[11px]">
                      <span className="text-[#0C132E]">{r.subs}</span>
                      <span className="text-[#1E37CC] font-semibold">{r.er}</span>
                      <span className="rounded bg-[#E8ECFA] px-2 py-0.5 text-[10px] text-[#1E37CC]">
                        {r.email}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
