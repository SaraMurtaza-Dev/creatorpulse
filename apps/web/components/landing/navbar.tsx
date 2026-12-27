"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/dashboard/logo";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Home", href: "#creators", active: true },
  { label: "Suite", href: "#suite", active: false },
  { label: "Benefits", href: "#benefits", active: false },
  { label: "Workflow", href: "#workflow", active: false },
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
          ? "bg-[#F3F0E6]/92 backdrop-blur-xl border-b border-[#DFD9C9]"
          : "bg-[#F3F0E6]/90 backdrop-blur-md border-b border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Crisp Geometric Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-bold tracking-[0.08em] uppercase text-[#0C132E] hover:opacity-85 transition-opacity"
        >
          <span className="h-7 w-7 shrink-0">
            <Logo />
          </span>
          <span>
            CREATORPULSE<span className="text-[#1E37CC]">.</span>
          </span>
        </Link>

        {/* Center: Partify-Style Pill Navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-2">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-all",
                item.active
                  ? "bg-white text-[#0C132E] shadow-2xs border border-[#DFD9C9]"
                  : "text-[#0C132E]/70 hover:text-[#0C132E] hover:bg-white/70 border border-transparent"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  item.active ? "bg-[#1E37CC]" : "bg-[#0C132E]/20"
                )}
              />
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Sign In + Solid Midnight Navy Pill CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="text-[12.5px] font-medium text-[#0C132E]/75 hover:text-[#0C132E] transition-colors px-2"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-[#0C132E] px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white shadow-sm transition-all hover:bg-[#1E37CC]"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFD9C9] bg-white text-[#0C132E]"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DFD9C9] bg-[#F3F0E6] px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-1.5">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-[#0C132E] hover:bg-white/80"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-[#DFD9C9]">
            <Link
              href="/login"
              className="flex-1 text-center rounded-full border border-[#DFD9C9] bg-white py-2 text-xs font-semibold uppercase tracking-wider text-[#0C132E]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="flex-1 text-center rounded-full bg-[#0C132E] py-2 text-xs font-semibold uppercase tracking-wider text-white"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
