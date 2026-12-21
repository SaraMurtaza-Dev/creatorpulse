"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/dashboard/logo";
import { Button } from "@/components/ui/button";
import {
    FileSignature,
    Scale,
    Users,
    CreditCard,
    AlertTriangle,
    Terminal,
    Ban,
    Gavel,
    ArrowLeft,
    Search
} from "lucide-react";

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-primary/10">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
                <div className="container max-w-7xl mx-auto h-14 flex items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="w-8 h-8 bg-primary/5 rounded-lg flex items-center justify-center border border-primary/10 shadow-lg shadow-primary/5 group-hover:scale-110 transition-transform p-1">
                                <Logo className="w-full h-full" />
                            </div>
                            <span className="font-bold text-base tracking-tight text-foreground">
                                CreatorPulse AI
                            </span>
                        </Link>
                        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted-foreground">
                            <Link href="/terms" className="text-foreground">Terms</Link>
                            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex relative group">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                            <input
                                type="text"
                                placeholder="Search terms..."
                                className="h-8 w-48 bg-muted/50 border border-transparent focus:border-border rounded-lg pl-8 pr-3 text-xs outline-none transition-all placeholder:text-muted-foreground/70"
                            />
                        </div>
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
                {/* Hero Section */}
                <div className="max-w-3xl mx-auto text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 mb-6"
                    >
                        <Scale className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Service Agreement</span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-black tracking-tight text-foreground mb-6"
                    >
                        Terms of Service
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-sm md:text-base text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed"
                    >
                        By using CreatorPulse AI, you agree to these terms. They define our relationship and the rules that govern the use of our autonomous influencer platform.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="mt-8 flex items-center justify-center gap-4 text-xs font-bold text-muted-foreground/60 uppercase tracking-widest"
                    >
                        <span>Last Updated: January 31, 2026</span>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <span>Version 2.1.0</span>
                    </motion.div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Acceptance */}
                    <SectionCard
                        title="1. Acceptance of Terms"
                        icon={FileSignature}
                        delay={0.4}
                        className="md:col-span-2 lg:col-span-2"
                    >
                        <p>By accessing or using the CreatorPulse AI platform ("Service"), accessible from creatorpulse.ai, you are agreeing to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the Service.</p>
                        <p>These terms apply to all visitors, users, and others who access or use the Service. Your access to and use of the Service is conditioned on your acceptance of and compliance with these Terms.</p>
                    </SectionCard>

                    {/* Stats Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="bg-orange-500/5 border border-orange-500/10 rounded-3xl p-6 flex flex-col justify-between"
                    >
                        <div>
                            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center mb-4">
                                <AlertTriangle className="w-5 h-5 text-orange-500" />
                            </div>
                            <h3 className="text-sm font-bold text-foreground mb-1">Binding Agreement</h3>
                            <p className="text-xs text-muted-foreground">Legal contract between you and CreatorPulse AI</p>
                        </div>
                        <div className="mt-8">
                            <div className="p-3 rounded-xl bg-background border border-border/50">
                                <p className="text-[10px] text-muted-foreground leading-snug">
                                    <span className="font-bold text-foreground">Violation Risk:</span> Breach of these terms may result in immediate account termination without refund.
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Account Terms */}
                    <SectionCard title="2. Account Terms" icon={Users} delay={0.6}>
                        <ul className="list-disc pl-4 space-y-2 marker:text-primary">
                            <li>You must be 18 years or older to use this Service.</li>
                            <li>You must provide your legal full name, a valid email address, and any other information requested.</li>
                            <li>You are responsible for maintaining the security of your account and password.</li>
                            <li>You are responsible for all content posted and activity that occurs under your account.</li>
                        </ul>
                    </SectionCard>

                    {/* API Usage */}
                    <SectionCard title="3. API Usage" icon={Terminal} delay={0.7}>
                        <p>Customers may access their data via the Application Program Interface (API). Any use of the API, including use of the API through a third-party product that accesses CreatorPulse AI, is bound by these Terms of Service plus the following specific terms:</p>
                        <ul className="list-disc pl-4 space-y-1 marker:text-primary mt-2">
                            <li>Excessive abuse or unreasonably heavy usage may result in temporary or permanent suspension.</li>
                            <li>CreatorPulse AI reserves the right to determine abuse or excessive usage.</li>
                        </ul>
                    </SectionCard>

                    {/* Payment Terms */}
                    <SectionCard title="4. Payment & Refunds" icon={CreditCard} delay={0.8}>
                        <p>The Service is billed in advance on a monthly or annual basis and is non-refundable, except as required by law.</p>
                        <ul className="list-disc pl-4 space-y-1 marker:text-primary mt-2">
                            <li>There will be no refunds or credits for partial months of service, upgrade/downgrade refunds, or refunds for months unused with an open account.</li>
                            <li>All fees are exclusive of all taxes, levies, or duties imposed by taxing authorities.</li>
                        </ul>
                    </SectionCard>

                    {/* Prohibited Uses */}
                    <SectionCard title="5. Prohibited Uses" icon={Ban} delay={0.9} className="md:col-span-2 lg:col-span-2">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <p className="mb-4">You agree not to use the Service:</p>
                                <ul className="space-y-2">
                                    {[
                                        "In any way that violates any applicable national or international law",
                                        "To transmit any advertising or promotional material (spam)",
                                        "To impersonate or attempt to impersonate CreatorPulse AI or others",
                                        "To engage in any conduct that restricts or inhibits anyone's use of the Service"
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-center gap-2">
                                            <div className="w-1 h-1 rounded-full bg-red-500" />
                                            <span className="text-xs text-muted-foreground">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="bg-muted/30 rounded-xl p-4 border border-border/50 flex flex-col justify-center">
                                <div className="flex items-center gap-3 mb-3">
                                    <Gavel className="w-5 h-5 text-red-500" />
                                    <span className="font-bold text-foreground text-sm">Governing Law</span>
                                </div>
                                <p className="text-xs text-muted-foreground mb-4">These Terms shall be governed and construed in accordance with the laws of Delaware, United States, without regard to its conflict of law provisions.</p>
                            </div>
                        </div>
                    </SectionCard>

                    {/* Termination */}
                    <SectionCard title="6. Termination" icon={AlertTriangle} delay={1.0}>
                        <p>We may terminate or suspend access to our Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
                        <p className="mt-2">All provisions of the Terms which by their nature should survive termination shall survive termination.</p>
                    </SectionCard>

                    {/* Contact */}
                    <div className="md:col-span-2 lg:col-span-3 mt-8 p-1">
                        <div className="bg-gradient-to-r from-orange-500/10 via-orange-500/5 to-transparent border border-orange-500/20 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="text-center md:text-left">
                                <h3 className="text-xl font-bold text-foreground mb-2">Legal inquiries?</h3>
                                <p className="text-sm text-muted-foreground">Contact our legal team for specific clarifications.</p>
                            </div>
                            <div className="flex gap-3">
                                <Link href="/contact">
                                    <Button className="font-semibold shadow-lg shadow-orange-500/20">Contact Legal</Button>
                                </Link>
                            </div>
                        </div>
                    </div>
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

function SectionCard({ title, icon: Icon, children, className, delay = 0 }: { title: string, icon: any, children: React.ReactNode, className?: string, delay?: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay, duration: 0.4 }}
            className={`bg-card hover:bg-muted/10 transition-all border border-border rounded-[24px] p-6 md:p-8 shadow-sm ${className}`}
        >
            <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-orange-500" />
                </div>
                <h2 className="text-base font-bold text-foreground">{title}</h2>
            </div>
            <div className="text-xs md:text-sm text-muted-foreground leading-relaxed space-y-4 font-medium">
                {children}
            </div>
        </motion.div>
    );
}
