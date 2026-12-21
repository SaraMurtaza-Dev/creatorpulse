import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/dashboard/logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#171514] text-white pt-20 sm:pt-24 pb-10">
      {/* Subtle Top Warm Blush Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[300px] w-[700px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(209,154,154,0.18)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Unified Editorial CTA */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-16 border-b border-white/10">
          <div className="max-w-xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1 text-xs font-medium text-[#E6B8B8]">
              Start in seconds · No credit card needed
            </span>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.038em] leading-[1.06] text-white">
              Ready to build your creator program?
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-[#D19A9A] px-7 py-3.5 text-sm font-semibold text-stone-950 shadow-md transition-all hover:bg-[#dfa8a8]"
            >
              Get started free
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-white/15 bg-white/[0.05] px-7 py-3.5 text-sm font-medium text-white transition-all hover:bg-white/10"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Middle 4-Column Studio Navigation */}
        <div className="py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-semibold tracking-[-0.03em] text-white"
            >
              <span className="h-8 w-8 shrink-0 ring-1 ring-white/15 rounded-xl overflow-hidden">
                <Logo />
              </span>
              <span>
                creatorpulse<span className="text-[#D19A9A]">.</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-stone-400">
              Find the right creators, approve personal 3-step emails, and manage every reply in
              one calm workspace.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Product</p>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <a href="#features" className="hover:text-[#E6B8B8] transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#E6B8B8] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#integrations" className="hover:text-[#E6B8B8] transition-colors">
                  Integrations
                </a>
              </li>
              <li>
                <a href="#workflow" className="hover:text-[#E6B8B8] transition-colors">
                  Workflow
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Workspace</p>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <Link href="/signup" className="hover:text-[#E6B8B8] transition-colors">
                  Get started
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#E6B8B8] transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-[#E6B8B8] transition-colors">
                  Help center
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Legal</p>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <Link href="/privacy" className="hover:text-[#E6B8B8] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#E6B8B8] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#E6B8B8] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Subtle Architectural Wordmark */}
        <div aria-hidden="true" className="select-none overflow-hidden pt-2 pb-6 text-center">
          <p className="text-[clamp(3.2rem,11vw,8.5rem)] font-semibold leading-none tracking-[-0.05em] text-white/[0.045] whitespace-nowrap">
            creatorpulse<span className="text-[#D19A9A]/15">.</span>
          </p>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <p>&copy; {new Date().getFullYear()} CreatorPulse AI. All rights reserved.</p>
          <p className="text-stone-400">Made for modern brands &amp; creator teams</p>
        </div>
      </div>
    </footer>
  );
}
