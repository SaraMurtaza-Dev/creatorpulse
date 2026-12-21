"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/dashboard/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Search,
    BookOpen,
    CreditCard,
    Settings,
    Zap,
    MessageSquare,
    LifeBuoy,
    ArrowRight,
    Terminal,
    Users
} from "lucide-react";

const categories = [
    { icon: Zap, title: "Getting Started", desc: "Setup guide, first campaign" },
    { icon: Settings, title: "Account & Settings", desc: "Profile, security, team" },
    { icon: CreditCard, title: "Billing & Plans", desc: "Invoices, upgrades" },
    { icon: Terminal, title: "API & Webhooks", desc: "Developer documentation" },
    { icon: Users, title: "Integrations", desc: "CRM, Email, Calendar tools" },
    { icon: MessageSquare, title: "FAQs", desc: "Common questions & answers" },
];

const popularArticles = [
    "How to connect your CRM",
    "Understanding AI scores",
    "Setting up custom domains",
    "Billing cycle explanation",
];

export default function HelpPage() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-blue-500/10">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
                <div className="container max-w-7xl mx-auto h-14 flex items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="w-8 h-8 bg-blue-500/5 rounded-lg flex items-center justify-center border border-blue-500/10 shadow-lg shadow-blue-500/5 group-hover:scale-110 transition-transform p-1">
                                <Logo className="w-full h-full" />
                            </div>
                            <span className="font-bold text-base tracking-tight text-foreground">
                                CreatorPulse AI
                            </span>
                        </Link>
                        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted-foreground">
                            <Link href="/help" className="text-foreground">Help Center</Link>
                            <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/login">
                            <Button size="sm" variant="ghost" className="h-8 text-xs font-semibold">Sign In</Button>
                        </Link>
                        <Link href="/signup">
                            <Button size="sm" className="h-8 text-xs font-semibold px-4">Get Started</Button>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-20">
                {/* Hero Search */}
                <div className="max-w-2xl mx-auto text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 mb-6"
                    >
                        <LifeBuoy className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Support Hub</span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl font-black tracking-tight text-foreground mb-6"
                    >
                        How can we help you?
                    </motion.h1>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="relative max-w-lg mx-auto"
                    >
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search for articles (e.g., 'API keys', 'billing')..."
                            className="h-14 pl-12 pr-4 bg-card border-border shadow-lg rounded-2xl text-base focus:ring-2 focus:ring-blue-500/20"
                        />
                    </motion.div>
                </div>

                {/* Categories Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-20">
                    {categories.map((cat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 + 0.3 }}
                            className="group bg-card hover:bg-blue-500/5 border border-border hover:border-blue-500/20 rounded-[24px] p-6 transition-all cursor-pointer"
                        >
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 group-hover:bg-blue-500/20 flex items-center justify-center mb-4 transition-colors">
                                <cat.icon className="w-5 h-5 text-blue-500" />
                            </div>
                            <h3 className="text-base font-bold text-foreground mb-1 group-hover:text-blue-500 transition-colors">{cat.title}</h3>
                            <p className="text-xs text-muted-foreground font-medium">{cat.desc}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Popular Articles & Contact */}
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Articles */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                        className="bg-card border border-border rounded-[32px] p-8"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <BookOpen className="w-5 h-5 text-foreground" />
                            <h2 className="text-lg font-bold text-foreground">Popular Articles</h2>
                        </div>
                        <ul className="space-y-4">
                            {[
                                "How to connect your Instagram",
                                "Understanding engagement metrics",
                                "Setting up custom domains",
                                "Billing cycle explanation",
                            ].map((article, i) => (
                                <li key={i} className="group flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer border border-transparent hover:border-border/50">
                                    <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{article}</span>
                                    <ArrowRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-foreground transition-colors opacity-0 group-hover:opacity-100" />
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Contact CTA */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                        className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[32px] p-8 text-white flex flex-col justify-between relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                        <div>
                            <h2 className="text-2xl font-black mb-2">Still stuck?</h2>
                            <p className="text-blue-100/80 text-sm font-medium leading-relaxed max-w-xs">
                                Our support team is available 24/7 to help you with any issues.
                            </p>
                        </div>

                        <div className="mt-8">
                            <Link href="/contact">
                                <Button size="lg" className="w-full bg-white text-blue-600 hover:bg-white/90 font-bold border-none">
                                    Contact Support
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </main>
            {/* Simple Footer */}
            <footer className="border-t border-border py-12 bg-muted/20">
                <div className="container max-w-7xl mx-auto px-4 text-center">
                    <p className="text-xs font-medium text-muted-foreground">&copy; 2026 CreatorPulse AI All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
