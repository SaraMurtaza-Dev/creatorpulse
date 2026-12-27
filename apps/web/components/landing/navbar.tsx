"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/dashboard/logo";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Platform", href: "#platform" },
  { label: "Three Layers", href: "#layers" },
  { label: "AI Agents", href: "#agents" },
  { label: "Governance", href: "#governance" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "bg-[#EAE6DA]/95 backdrop-blur-xl border-b border-[#DCD6C6]"
          : "bg-[#EAE6DA]"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Clean Nav Links */}
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold tracking-[-0.02em] text-[#0C132E] hover:opacity-85 transition-opacity"
          >
            <span className="h-7 w-7 shrink-0">
              <Logo />
            </span>
            <span className="font-serif text-[21px] font-medium tracking-[-0.02em]">
              CreatorPulse
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13.5px] font-medium text-[#0C132E]/75 transition-colors hover:text-[#0C132E]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right: Log in + Outlined Sign up + Royal Cobalt Get started (exact Apollo button triad) */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/login"
            className="px-3 py-2 text-[13.5px] font-medium text-[#0C132E]/80 hover:text-[#0C132E] transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg border border-[#0C132E]/75 bg-transparent px-4 py-2 text-[13px] font-medium text-[#0C132E] transition-colors hover:bg-white/70"
          >
            Sign up for free
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-[#1E37CC] px-4 py-2 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#162AA3]"
          >
            Get started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#0C132E]/20 bg-white/70 text-[#0C132E]"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCD6C6] bg-[#EAE6DA] px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-1.5">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#0C132E] hover:bg-white/60"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-[#DCD6C6]">
            <Link
              href="/login"
              className="flex-1 text-center rounded-lg border border-[#0C132E]/40 bg-white py-2 text-xs font-medium text-[#0C132E]"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="flex-1 text-center rounded-lg bg-[#1E37CC] py-2 text-xs font-medium text-white"
            >
              Sign up for free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
