"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/dashboard/logo";
import { Button } from "@/components/ui/button";
import {
    Shield,
    Lock,
    Eye,
    FileText,
    Server,
    Globe,
    UserCheck,
    Bell,
    ArrowLeft,
    ChevronRight,
    Search
} from "lucide-react";

export default function PrivacyPage() {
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
                            <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
                            <Link href="/privacy" className="text-foreground">Privacy</Link>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex relative group">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                            <input
                                type="text"
                                placeholder="Search policy..."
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
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 mb-6"
                    >
                        <Shield className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Legal Protocol</span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-black tracking-tight text-foreground mb-6"
                    >
                        Privacy Policy
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-sm md:text-base text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed"
                    >
                        We believe in protecting the integrity of creator and brand data. Our architecture is designed to safeguard your campaigns with enterprise-grade security and transparency.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="mt-8 flex items-center justify-center gap-4 text-xs font-bold text-muted-foreground/60 uppercase tracking-widest"
                    >
                        <span>Last Updated: January 31, 2026</span>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <span>Version 4.2.0</span>
                    </motion.div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Introduction Card */}
                    <SectionCard
                        title="1. Introduction"
                        icon={FileText}
                        delay={0.4}
                        className="md:col-span-2 lg:col-span-2"
                    >
                        <p>This Privacy Policy describes how CreatorPulse AI ("we", "us", or "our") collects, uses, and discloses your information when you use our AI-powered influencer marketing platform (the "Service"). By accessing or using the Service, you agree to this Privacy Policy.</p>
                        <p>We are committed to protecting your personal information and your right to privacy. If you have any questions or concerns about our policy, or our practices with regards to your personal information, please contact us at privacy@creatorpulse.ai.</p>
                    </SectionCard>

                    {/* Quick Stats Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="bg-primary/5 border border-primary/10 rounded-3xl p-6 flex flex-col justify-between"
                    >
                        <div>
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                                <Eye className="w-5 h-5 text-primary" />
                            </div>
                            <h3 className="text-sm font-bold text-foreground mb-1">Data Visibility</h3>
                            <p className="text-xs text-muted-foreground">You control who sees what.</p>
                        </div>
                        <div className="mt-8 space-y-3">
                            <div className="flex justify-between items-center text-xs">
                                <span className="font-medium text-muted-foreground">Encryption</span>
                                <span className="font-bold text-foreground">AES-256</span>
                            </div>
                            <div className="w-full h-1 bg-primary/10 rounded-full overflow-hidden">
                                <div className="w-full h-full bg-primary" />
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="font-medium text-muted-foreground">Compliance</span>
                                <span className="font-bold text-foreground">SOC 2 Type II</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Information Collection */}
                    <SectionCard title="2. Information Collection" icon={Server} delay={0.6}>
                        <ul className="list-disc pl-4 space-y-2 marker:text-primary">
                            <li><strong>Account Data:</strong> Name, email, company info, and billing details processed via Stripe.</li>
                            <li><strong>Usage Data:</strong> Device info, IP address, browser type, and interaction logs.</li>
                            <li><strong>Synced Data:</strong> CRM contacts, influencer lists, and campaign metadata when you connect integrations.</li>
                        </ul>
                    </SectionCard>

                    {/* Creating & Using Data */}
                    <SectionCard title="3. Use of Information" icon={UserCheck} delay={0.7}>
                        <p>We use collected data solely for:</p>
                        <ul className="list-disc pl-4 space-y-2 marker:text-primary mt-2">
                            <li>Providing and maintaining the Service.</li>
                            <li>Generating AI creator insights (your data is isolated).</li>
                            <li>Detecting and preventing fraud.</li>
                            <li>Communicating updates and security alerts.</li>
                        </ul>
                        <div className="mt-4 p-3 rounded-xl bg-muted/50 border border-border/50">
                            <p className="text-[10px] font-medium text-muted-foreground">
                                <span className="text-primary font-bold">NOTE:</span> We do NOT sell your data to third parties.
                            </p>
                        </div>
                    </SectionCard>

                    {/* Data Sharing */}
                    <SectionCard title="4. Data Sharing" icon={Globe} delay={0.8}>
                        <p>We may share data with trusted vendors:</p>
                        <div className="grid grid-cols-2 gap-2 mt-3">
                            {['AWS', 'OpenAI', 'Stripe', 'Vercel'].map(vendor => (
                                <div key={vendor} className="px-3 py-1.5 rounded-lg bg-background border border-border text-center">
                                    <span className="text-[10px] font-bold">{vendor}</span>
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    {/* Security */}
                    <SectionCard title="5. Security Measures" icon={Lock} delay={0.9} className="md:col-span-2 lg:col-span-2">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <p className="mb-4">We implement industry-leading security measures designed to protect your data from unauthorized access, disclosure, alteration, and destruction.</p>
                                <ul className="space-y-2">
                                    {[
                                        "End-to-end encryption in transit and at rest",
                                        "Regular penetration testing and security audits",
                                        "Role-based access control (RBAC)",
                                        "Multi-factor authentication (MFA) enforcement"
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-center gap-2">
                                            <div className="w-1 h-1 rounded-full bg-green-500" />
                                            <span className="text-xs text-muted-foreground">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="bg-muted/30 rounded-xl p-4 border border-border/50 flex flex-col justify-center">
                                <div className="flex items-center gap-3 mb-3">
                                    <Shield className="w-5 h-5 text-green-500" />
                                    <span className="font-bold text-foreground text-sm">Security Compliance</span>
                                </div>
                                <p className="text-xs text-muted-foreground mb-4">Our systems are built to meet the most stringent security standards.</p>
                                <div className="flex gap-2">
                                    <span className="px-2 py-1 rounded bg-background border border-border text-[10px] font-bold text-muted-foreground">GDPR</span>
                                    <span className="px-2 py-1 rounded bg-background border border-border text-[10px] font-bold text-muted-foreground">CCPA</span>
                                    <span className="px-2 py-1 rounded bg-background border border-border text-[10px] font-bold text-muted-foreground">SOC 2</span>
                                </div>
                            </div>
                        </div>
                    </SectionCard>

                    {/* User Rights */}
                    <SectionCard title="6. Your Rights" icon={Bell} delay={1.0}>
                        <p>Depending on your location, you may have rights to:</p>
                        <ul className="list-disc pl-4 space-y-1 marker:text-primary mt-2">
                            <li>Access and export your data.</li>
                            <li>Request rectification or erasure.</li>
                            <li>Object to processing.</li>
                            <li>Withdraw consent at any time.</li>
                        </ul>
                    </SectionCard>

                    {/* Contact */}
                    <div className="md:col-span-2 lg:col-span-3 mt-8 p-1">
                        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="text-center md:text-left">
                                <h3 className="text-xl font-bold text-foreground mb-2">Have specific privacy concerns?</h3>
                                <p className="text-sm text-muted-foreground">Our Data Protection Officer is available to answer your questions.</p>
                            </div>
                            <div className="flex gap-3">
                                <Link href="/contact">
                                    <Button className="font-semibold shadow-lg shadow-primary/20">Contact Privacy Team</Button>
                                </Link>
                                <Link href="/help">
                                    <Button variant="outline" className="bg-background">Visit Help Center</Button>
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
            className={`bg-card hover:bg-muted/10 transition-colors border border-border rounded-[24px] p-6 md:p-8 shadow-sm ${className}`}
        >
            <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-base font-bold text-foreground">{title}</h2>
            </div>
            <div className="text-xs md:text-sm text-muted-foreground leading-relaxed space-y-4 font-medium">
                {children}
            </div>
        </motion.div>
    );
}
