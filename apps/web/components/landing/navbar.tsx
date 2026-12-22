"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/dashboard/logo";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Integrations", href: "#integrations" },
  { label: "Workflow", href: "#workflow" },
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
          ? "bg-[#F3F0E6]/90 backdrop-blur-xl border-b border-stone-200/80"
          : "bg-[#F3F0E6]/80 backdrop-blur-md border-b border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Emblem + Editorial Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-semibold tracking-[-0.03em] text-[#0C132E] hover:opacity-85 transition-opacity"
        >
          <span className="h-8 w-8 shrink-0">
            <Logo />
          </span>
          <span>
            creatorpulse<span className="text-[#1E37CC]">.</span>
          </span>
        </Link>

        {/* Quiet Centered Nav */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13.5px] font-medium text-stone-600 transition-colors hover:text-[#0C132E]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Clean Right Actions */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/login"
            className="text-[13.5px] font-medium text-stone-600 transition-colors hover:text-[#0C132E]"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-[#1E37CC] px-5 py-2 text-[13px] font-medium text-white transition-all hover:bg-[#162AA3]"
          >
            Get started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-stone-200 text-stone-800"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-[#F3F0E6] px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 flex flex-col gap-2 border-t border-stone-200">
            <Link
              href="/login"
              className="w-full rounded-full border border-stone-300 px-4 py-2 text-center text-sm font-medium text-stone-800"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="w-full rounded-full bg-[#1E37CC] px-4 py-2 text-center text-sm font-medium text-white"
            >
              Get started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
