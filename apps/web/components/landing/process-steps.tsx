"use client";

import { motion } from "framer-motion";
import { Section, SectionHeader } from "./section-wrapper";
import {
    Search,
    UserPlus,
    PenTool,
    Send,
    MessageSquareText,
    Filter,
    Database,
    Sparkles,
    Clock,
    CheckCircle2,
    Linkedin,
    Mail,
    ArrowRight,
    Zap,
    BarChart3,
    Globe,
    User,
    CalendarCheck,
    MoreHorizontal
} from "lucide-react";

const workflowSteps = [
    {
        id: "01",
        title: "Creator Search",
        subtitle: "Find Perfect Matches",
        icon: Filter,
        color: "primary",
        description: "AI scans Levanta and social platforms to find creators matching your brand.",
        mock: {
            header: "Search Criteria",
            items: [
                { label: "Niche", value: "Tech, Lifestyle" },
                { label: "Followers", value: "10k - 500k" },
                { label: "Platform", value: "YouTube, IG" },
                { label: "Engagement", value: "> 3.5%" }
            ],
            badge: "850 Matches"
        }
    },
    {
        id: "02",
        title: "Content Analysis",
        subtitle: "Watch & Learn",
        icon: Database,
        color: "accent",
        description: "Analyzes their recent videos and posts to understand their style.",
        mock: {
            header: "Profile Scanned",
            items: [
                { icon: Globe, value: "Latest Review Video" },
                { icon: Linkedin, value: "High Engagement" },
                { icon: User, value: "Verified Contact" }
            ],
            badge: "Fit Score: 99/100"
        }
    },
    {
        id: "03",
        title: "Smart Offers",
        subtitle: "Personalize Pitches",
        icon: Sparkles,
        color: "primary",
        description: "Crafts unique collab offers referencing their specific content.",
        mock: {
            header: "Drafting Offer...",
            code: "Hi {{name}},\nLoved your review of...",
            tags: ["Tone: Casual", "Hook: Recent Video"],
            badge: "5 Variants"
        }
    },
    {
        id: "04",
        title: "Outreach",
        subtitle: "Email & Levanta DM",
        icon: Send,
        color: "accent",
        description: "Sends coordinates messages across Email and Levanta automatically.",
        mock: {
            header: "Sequence Active",
            timeline: [
                { day: "Day 1", action: "Email", status: "Sent" },
                { day: "Day 2", action: "Levanta DM", status: "Queued" },
                { day: "Day 4", action: "Follow-up", status: "Pending" }
            ],
            badge: "Reply Rate: 34%"
        }
    },
    {
        id: "05",
        title: "Onboarding",
        subtitle: "Sign & Ship",
        icon: CalendarCheck,
        color: "primary",
        description: "Handles questions, negotiation, and sends product instructions.",
        mock: {
            header: "Outcome",
            items: [
                { label: "Sentiment", value: "Interested" },
                { label: "Action", value: "Send Product" },
                { label: "Status", value: "Joined" }
            ],
            badge: "Creator Signed"
        }
    }
];

export function HowItWorks() {
    return (
        <Section id="how-it-works" className="bg-zinc-50 dark:bg-zinc-950/50 relative overflow-hidden">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDIwIEwgMjAgMjAgMjAgMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDAsMCwwLDAuMDgpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] dark:bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDIwIEwgMjAgMjAgMjAgMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDgpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50" />

            <SectionHeader
                subtitle="The Architecture"
                title="Automated Recruiting Engine"
                description="Five steps to autopilot. From discovery to signed creator without lifting a finger."
            />

            <div className="mt-16 relative">
                {/* Connecting Line (Desktop) */}
                <div className="hidden lg:block absolute top-[160px] left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-800 to-transparent -z-10" />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
                    {workflowSteps.map((step, index) => (
                        <motion.div
                            key={step.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.15 }}
                            className="group relative"
                        >
                            {/* Step Indicator */}
                            <div className="flex items-center justify-between mb-4 px-2">
                                <span className="text-[10px] font-bold text-zinc-400 tracking-widest uppercase font-mono">
                                    Step {step.id}
                                </span>
                                {index < workflowSteps.length - 1 && (
                                    <ArrowRight className="w-4 h-4 text-zinc-300 dark:text-zinc-700 lg:hidden" />
                                )}
                            </div>

                            {/* Main Card */}
                            <div className="h-full bg-card rounded-xl border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
                                {/* Card Header with Color Glow */}
                                <div className="p-4 border-b border-border relative">
                                    <div className={`absolute -right-6 -top-6 w-16 h-16 bg-${step.color}/10 rounded-full blur-xl group-hover:bg-${step.color}/20 transition-colors`} />

                                    <div className="flex items-start justify-between mb-2">
                                        <div className={`p-2 rounded-lg bg-${step.color}/10 text-${step.color}`}>
                                            <step.icon className="w-4 h-4" />
                                        </div>
                                        <Zap className={`w-3 h-3 text-${step.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                                    </div>
                                    <h3 className="text-sm font-bold text-foreground">{step.title}</h3>
                                    <p className="text-[10px] text-muted-foreground font-medium">{step.subtitle}</p>
                                </div>

                                {/* Visual/Data Mock Section */}
                                <div className="p-3 bg-muted/30 flex-grow">
                                    <div className="bg-card border border-border rounded-lg p-2.5 h-full flex flex-col gap-2">
                                        <div className="flex items-center justify-between border-b border-border pb-1.5 mb-0.5">
                                            <span className="text-[9px] font-semibold text-muted-foreground uppercase">{step.mock.header}</span>
                                            <MoreHorizontal className="w-3 h-3 text-muted-foreground/50" />
                                        </div>

                                        {/* Dynamic Content based on Step Type */}
                                        {step.id === "01" && (
                                            <div className="space-y-1.5">
                                                {step.mock.items?.map((item: any, i: number) => (
                                                    <div key={i} className="flex justify-between text-[9px]">
                                                        <span className="text-muted-foreground">{item.label}</span>
                                                        <span className="font-medium text-foreground">{item.value}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {step.id === "02" && (
                                            <div className="space-y-1.5">
                                                {step.mock.items?.map((item: any, i: number) => (
                                                    <div key={i} className="flex items-center gap-2 text-[9px] bg-muted/50 p-1 rounded border border-border">
                                                        {item.icon && <item.icon className="w-3 h-3 text-primary" />}
                                                        <span className="text-foreground">{item.value}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {step.id === "03" && (
                                            <div className="space-y-2">
                                                <div className="text-[9px] font-mono text-muted-foreground bg-muted/50 p-1.5 rounded border border-border leading-relaxed">
                                                    {step.mock.code}
                                                </div>
                                                <div className="flex flex-wrap gap-1">
                                                    {step.mock.tags?.map((tag, i) => (
                                                        <span key={i} className="text-[8px] px-1 py-0.5 bg-primary/10 text-primary rounded font-bold">
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {step.id === "04" && (
                                            <div className="space-y-1.5 relative">
                                                <div className="absolute left-[5px] top-1 bottom-1 w-0.5 bg-border" />
                                                {step.mock.timeline?.map((t: any, i: number) => (
                                                    <div key={i} className="flex items-center gap-2 text-[9px] relative z-10">
                                                        <div className={`w-3 h-3 rounded-full border-2 border-background flex items-center justify-center ${t.status === 'Sent' ? 'bg-primary' :
                                                            t.status === 'Queued' ? 'bg-muted' : 'bg-background border-muted'
                                                            }`}>
                                                            {t.status === 'Sent' && <CheckCircle2 className="w-2 h-2 text-primary-foreground" />}
                                                        </div>
                                                        <span className="text-muted-foreground w-8">{t.day}</span>
                                                        <span className="font-medium text-foreground">{t.action}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {step.id === "05" && (
                                            <div className="flex flex-col gap-2 justify-center h-full">
                                                <div className="flex items-center justify-center">
                                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                                                        <CalendarCheck className="w-5 h-5 text-primary" />
                                                    </div>
                                                </div>
                                                <div className="text-center">
                                                    <p className="text-[9px] text-muted-foreground uppercase tracking-tight font-bold">Status</p>
                                                    <p className="text-[10px] font-black text-primary">Meeting Confirmed</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Footer Badge */}
                                        <div className="mt-auto pt-2 border-t border-border flex justify-end">
                                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter bg-${step.color}/10 text-${step.color}`}>
                                                {step.mock.badge}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Description Footer */}
                                <div className="p-4 bg-card border-t border-border">
                                    <p className="text-[10px] md:text-[11px] leading-relaxed text-muted-foreground font-medium">
                                        {step.description}
                                    </p>
                                </div>
                            </div>

                            {/* Connection Arrow (Desktop) */}
                            {index < workflowSteps.length - 1 && (
                                <div className="hidden lg:flex absolute top-[160px] -right-4 w-8 items-center justify-center z-20">
                                    <div className="w-8 h-8 rounded-full bg-background border border-border shadow-sm flex items-center justify-center">
                                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>
        </Section>
    );
}