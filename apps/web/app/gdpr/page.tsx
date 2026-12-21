"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/dashboard/logo";
import { Button } from "@/components/ui/button";
import {
    Flag,
    Database,
    Scale,
    Globe,
    UserCheck,
    FileCheck,
    Smartphone,
    Search
} from "lucide-react";

export default function GDPRPage() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-teal-500/10">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
                <div className="container max-w-7xl mx-auto h-14 flex items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="w-8 h-8 bg-teal-500/5 rounded-lg flex items-center justify-center border border-teal-500/10 shadow-lg shadow-teal-500/5 group-hover:scale-110 transition-transform p-1">
                                <Logo className="w-full h-full" />
                            </div>
                            <span className="font-bold text-base tracking-tight text-foreground">
                                CreatorPulse AI
                            </span>
                        </Link>
                        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted-foreground">
                            <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
                            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
                            <Link href="/gdpr" className="text-foreground">GDPR</Link>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex relative group">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                            <input
                                type="text"
                                placeholder="Search GDPR..."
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
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-500 mb-6"
                    >
                        <Flag className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">EU Compliance</span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-black tracking-tight text-foreground mb-6"
                    >
                        GDPR Compliance
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-sm md:text-base text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed"
                    >
                        We are fully compliant with the General Data Protection Regulation (GDPR). We respect your data sovereignty and provide tools to manage it.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="mt-8 flex items-center justify-center gap-4 text-xs font-bold text-muted-foreground/60 uppercase tracking-widest"
                    >
                        <span>Last Updated: January 31, 2026</span>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <span>Version 3.0.1</span>
                    </motion.div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Controller vs Processor */}
                    <SectionCard
                        title="1. Controller vs. Processor"
                        icon={Database}
                        delay={0.4}
                        className="md:col-span-2"
                    >
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="text-sm font-bold text-foreground mb-2">CreatorPulse AI as Controller</h4>
                                <p>We act as a data controller for your account information (billing, login details) relative to your direct relationship with us.</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-foreground mb-2">CreatorPulse AI as Processor</h4>
                                <p>We act as a data processor for the influencer and prospect data you process using our platform. You retain ownership of this data.</p>
                            </div>
                        </div>
                    </SectionCard>

                    {/* DPO Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="bg-teal-500/5 border border-teal-500/10 rounded-3xl p-6 flex flex-col justify-between"
                    >
                        <div>
                            <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center mb-4">
                                <UserCheck className="w-5 h-5 text-teal-500" />
                            </div>
                            <h3 className="text-sm font-bold text-foreground mb-1">Data Protection Officer</h3>
                            <p className="text-xs text-muted-foreground">Direct line for compliance.</p>
                        </div>
                        <div className="mt-8">
                            <div className="p-3 bg-background border border-border/50 rounded-xl mb-3">
                                <p className="text-[10px] text-muted-foreground font-mono">dpo@creatorpulse.ai</p>
                            </div>
                            <Button size="sm" variant="outline" className="w-full text-xs font-bold h-9">
                                Contact DPO
                            </Button>
                        </div>
                    </motion.div>

                    {/* Lawful Basis */}
                    <SectionCard title="2. Lawful Basis" icon={Scale} delay={0.6}>
                        <p>We process your personal data under the following lawful bases:</p>
                        <ul className="list-disc pl-4 space-y-1 marker:text-teal-500 mt-2">
                            <li><strong>Contract:</strong> To fulfill our service agreement.</li>
                            <li><strong>Consent:</strong> For marketing and cookies (revocable).</li>
                            <li><strong>Legitimate Interest:</strong> To improve security and fraud prevention.</li>
                        </ul>
                    </SectionCard>

                    {/* International Transfers */}
                    <SectionCard title="3. International Transfers" icon={Globe} delay={0.7}>
                        <p>Your data may be transferred to and processed in countries outside the EEA, primarily the United States.</p>
                        <div className="mt-4 p-3 rounded-xl bg-muted/50 border border-border/50">
                            <p className="text-[10px] text-muted-foreground">
                                <span className="font-bold text-foreground">Standard Contractual Clauses (SCCs):</span> We utilize SCCs to ensure adequate protection for these transfers.
                            </p>
                        </div>
                    </SectionCard>

                    {/* Data Subjects Rights */}
                    <SectionCard title="4. Your Rights" icon={FileCheck} delay={0.8}>
                        <div className="grid grid-cols-2 gap-2">
                            {['Access', 'Rectification', 'Erasure', 'Portability', 'Restriction', 'Objection'].map(right => (
                                <div key={right} className="px-3 py-1.5 rounded-lg bg-background border border-border text-center">
                                    <span className="text-[10px] font-bold">{right}</span>
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    {/* Subprocessors */}
                    <SectionCard title="5. Subprocessors" icon={Smartphone} delay={0.9} className="md:col-span-2 lg:col-span-3">
                        <div className="grid md:grid-cols-2 gap-8">
                            <div>
                                <p className="mb-4">We engage third-party subprocessors to support our Service. We maintain a list of all current subprocessors and have Data Processing Agreements (DPAs) in place with each.</p>
                                <Button size="sm" variant="outline" className="text-xs font-bold h-8">View Subprocessors List</Button>
                            </div>
                            <div className="bg-muted/30 rounded-xl p-5 border border-border/50">
                                <p className="text-xs font-medium text-foreground mb-2">Notification:</p>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    We will provide at least 30 days' notice before appointing any new subprocessor, giving you the opportunity to object if you have reasonable grounds.
                                </p>
                            </div>
                        </div>
                    </SectionCard>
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
                <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-teal-500" />
                </div>
                <h2 className="text-base font-bold text-foreground">{title}</h2>
            </div>
            <div className="text-xs md:text-sm text-muted-foreground leading-relaxed space-y-4 font-medium">
                {children}
            </div>
        </motion.div>
    );
}
