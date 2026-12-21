"use client";

import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Send, Mail, Twitter, Linkedin, Github } from "lucide-react";
import { Logo } from "@/components/dashboard/logo";

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-green-500/10">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
                <div className="container max-w-7xl mx-auto h-14 flex items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="w-8 h-8 bg-green-500/5 rounded-lg flex items-center justify-center border border-green-500/10 shadow-lg shadow-green-500/5 group-hover:scale-110 transition-transform p-1">
                                <Logo className="w-full h-full" />
                            </div>
                            <span className="font-bold text-base tracking-tight text-foreground">
                                CreatorPulse AI
                            </span>
                        </Link>
                        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted-foreground">
                            <Link href="/help" className="hover:text-foreground transition-colors">Help Center</Link>
                            <Link href="/contact" className="text-foreground">Contact</Link>
                        </nav>
                    </div>
                </div>
            </header>

            {/* HERO SECTION */}
            <section className="w-full py-20 md:py-32 bg-muted/5 flex flex-col items-center justify-center border-b border-border/40 text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary mb-4">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest">Available 24/7</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-black tracking-tight text-foreground uppercase">
                    Contact Us
                </h1>
                <p className="max-w-xl text-muted-foreground text-lg md:text-xl">
                    Ready to scale your influencer program? Let's have a conversation.
                </p>
            </section>

            <main className="flex-1 container max-w-7xl mx-auto px-4 sm:px-6 py-20">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">

                    {/* Left: Contact Info */}
                    <div className="space-y-10">
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold tracking-tight">Get in touch</h2>
                            <p className="text-muted-foreground text-lg">
                                Have questions about CreatorPulse AI? We're here to help you automate your influencer recruiting.
                            </p>
                        </div>

                        <div className="space-y-6">
                            {[
                                { title: "Sales", email: "sales@creatorpulse.ai" },
                                { title: "Support", email: "support@creatorpulse.ai" },
                                { title: "Press", email: "press@creatorpulse.ai" }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card/50">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-foreground">{item.title}</p>
                                        <p className="text-sm text-muted-foreground">{item.email}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-4">
                            {[Twitter, Linkedin, Github].map((Icon, i) => (
                                <Button key={i} size="icon" variant="outline" className="rounded-full w-10 h-10">
                                    <Icon className="w-4 h-4 text-muted-foreground" />
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Right: Form */}
                    <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
                        <form className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>First Name</Label>
                                    <Input placeholder="Jane" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Last Name</Label>
                                    <Input placeholder="Doe" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Work Email</Label>
                                <Input placeholder="jane@company.com" />
                            </div>

                            <div className="space-y-2">
                                <Label>Message</Label>
                                <textarea
                                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                                    placeholder="How can we help?"
                                />
                            </div>

                            <Button className="w-full" size="lg">
                                Send Message
                                <Send className="w-4 h-4 ml-2" />
                            </Button>
                            <p className="text-[10px] text-center text-muted-foreground">
                                By submitting, you agree to our <Link href="/privacy" className="underline">Privacy Policy</Link>.
                            </p>
                        </form>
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
