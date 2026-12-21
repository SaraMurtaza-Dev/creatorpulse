"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/dashboard/logo";
import { Button } from "@/components/ui/button";
import {
    Cookie,
    Settings,
    BarChart3,
    Target,
    ShieldCheck,
    Info,
    MousePointer2,
    Search
} from "lucide-react";

export default function CookiePolicyPage() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-purple-500/10">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
                <div className="container max-w-7xl mx-auto h-14 flex items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="w-8 h-8 bg-purple-500/5 rounded-lg flex items-center justify-center border border-purple-500/10 shadow-lg shadow-purple-500/5 group-hover:scale-110 transition-transform p-1">
                                <Logo className="w-full h-full" />
                            </div>
                            <span className="font-bold text-base tracking-tight text-foreground">
                                CreatorPulse AI
                            </span>
                        </Link>
                        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted-foreground">
                            <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
                            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
                            <Link href="/cookie-policy" className="text-foreground">Cookies</Link>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex relative group">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                            <input
                                type="text"
                                placeholder="Search cookies..."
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
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-500 mb-6"
                    >
                        <Cookie className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Cookie Tracking</span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-black tracking-tight text-foreground mb-6"
                    >
                        Cookie Policy
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-sm md:text-base text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed"
                    >
                        We use cookies to improve your experience, analyze site traffic, and personalize content. Transparency about these technologies is key to our relationship.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="mt-8 flex items-center justify-center gap-4 text-xs font-bold text-muted-foreground/60 uppercase tracking-widest"
                    >
                        <span>Last Updated: January 31, 2026</span>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <span>Version 1.5.2</span>
                    </motion.div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* What are Cookies */}
                    <SectionCard
                        title="1. What Are Cookies"
                        icon={Info}
                        delay={0.4}
                        className="md:col-span-2"
                    >
                        <p>Cookies are small text files that are placed on your computer or mobile device when you visit a website. They are widely used to make websites work more efficiently and to provide information to the owners of the site.</p>
                        <p>We use both session cookies (which disappear when you close your browser) and persistent cookies (which stay on your device until you delete them).</p>
                    </SectionCard>

                    {/* Preferences Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="bg-purple-500/5 border border-purple-500/10 rounded-3xl p-6 flex flex-col justify-between"
                    >
                        <div>
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4">
                                <Settings className="w-5 h-5 text-purple-500" />
                            </div>
                            <h3 className="text-sm font-bold text-foreground mb-1">Your Preferences</h3>
                            <p className="text-xs text-muted-foreground">Manage your consent settings.</p>
                        </div>
                        <div className="mt-8">
                            <Button size="sm" className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold text-xs h-9">
                                Manage Settings
                            </Button>
                        </div>
                    </motion.div>

                    {/* Essential Cookies */}
                    <SectionCard title="2. Essential Cookies" icon={ShieldCheck} delay={0.6}>
                        <p>These are necessary for the website to function and cannot be switched off in our systems. They are usually only set in response to actions made by you, such as logging in or filling in forms.</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <span className="px-2 py-1 rounded bg-background border border-border text-[10px] font-bold text-purple-500">Auth Token</span>
                            <span className="px-2 py-1 rounded bg-background border border-border text-[10px] font-bold text-purple-500">Session ID</span>
                        </div>
                    </SectionCard>

                    {/* Analytical Cookies */}
                    <SectionCard title="3. Analytical Cookies" icon={BarChart3} delay={0.7}>
                        <p>These allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us to know which pages are the most and least popular.</p>
                        <div className="mt-4 p-3 rounded-xl bg-muted/50 border border-border/50">
                            <p className="text-[10px] text-muted-foreground">
                                <span className="font-bold text-foreground">Provider:</span> Google Analytics, PostHog
                            </p>
                        </div>
                    </SectionCard>

                    {/* Marketing Cookies */}
                    <SectionCard title="4. Marketing Cookies" icon={Target} delay={0.8}>
                        <p>These may be set through our site by our advertising partners. They may be used by those companies to build a profile of your interests and show you relevant adverts on other sites.</p>
                    </SectionCard>

                    {/* How to Control */}
                    <SectionCard title="5. How to Control Cookies" icon={MousePointer2} delay={0.9} className="md:col-span-2 lg:col-span-3">
                        <div className="grid md:grid-cols-2 gap-8">
                            <div>
                                <p className="mb-4">You can set your browser to refuse all or some browser cookies, or to alert you when websites set or access cookies.</p>
                                <ul className="space-y-2">
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                        <span className="text-xs text-muted-foreground">Chrome: Settings &gt; Privacy and security</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                        <span className="text-xs text-muted-foreground">Safari: Preferences &gt; Privacy</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                        <span className="text-xs text-muted-foreground">Edge: Settings &gt; Cookies and site permissions</span>
                                    </li>
                                </ul>
                            </div>
                            <div className="bg-muted/30 rounded-xl p-5 border border-border/50">
                                <p className="text-xs font-medium text-foreground mb-2">Note on disabling:</p>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    If you disable or refuse cookies, please note that some parts of this website may become inaccessible or not function properly. Specifically, you may not be able to log in to the Dashboard.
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
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-purple-500" />
                </div>
                <h2 className="text-base font-bold text-foreground">{title}</h2>
            </div>
            <div className="text-xs md:text-sm text-muted-foreground leading-relaxed space-y-4 font-medium">
                {children}
            </div>
        </motion.div>
    );
}
