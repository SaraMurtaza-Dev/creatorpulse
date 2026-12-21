"use client";

import { motion } from "framer-motion";
import { Section, SectionHeader } from "./section-wrapper";
import {
    Mail,
    Zap,
    RefreshCcw,
    BarChart3,
    Users2,
    CheckCircle2,
    ShieldCheck,
    Sparkles,
    Clock,
    MessageSquare,
    ArrowRight,
    MousePointerClick,
    Inbox,
    Filter,
    Activity
} from "lucide-react";

const features = [
    {
        title: "Verified Deliverability",
        description: "Zero bounce rate guarantee with triple-verification.",
        icon: ShieldCheck,
        color: "primary",
        stats: { value: "99.8%", label: "Placement Rate" },
        visual: (
            <div className="flex flex-col gap-1.5 w-full">
                <div className="flex items-center gap-2 p-1.5 rounded bg-primary/10 border border-primary/20">
                    <CheckCircle2 className="w-3 h-3 text-primary" />
                    <span className="text-[9px] text-muted-foreground">sarah@gmail.com</span>
                    <span className="ml-auto text-[8px] font-bold text-primary">Valid</span>
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded bg-destructive/10 border border-destructive/20 opacity-50">
                    <CheckCircle2 className="w-3 h-3 text-destructive" />
                    <span className="text-[9px] text-muted-foreground">info@scam.io</span>
                    <span className="ml-auto text-[8px] font-bold text-destructive">Blocked</span>
                </div>
            </div>
        )
    },
    {
        title: "Hyper-Personalization",
        description: "AI watches their latest videos to craft relevant pitches.",
        icon: Sparkles,
        color: "accent",
        stats: { value: "3.4x", label: "More Replies" },
        visual: (
            <div className="space-y-1.5 w-full">
                <div className="flex gap-1.5">
                    <div className="w-0.5 h-full bg-accent-foreground rounded-full" />
                    <div className="text-[9px] text-muted-foreground leading-relaxed">
                        "Loved your review of <span className="bg-accent text-accent-foreground px-0.5 rounded font-medium">Model X</span>. The lighting setup was..."
                    </div>
                </div>
            </div>
        )
    },
    {
        title: "Cross-Channel Outreach",
        description: "Sequences that switch between Email and Levanta DMs.",
        icon: RefreshCcw,
        color: "primary",
        stats: { value: "Auto", label: "Follow-up" },
        visual: (
            <div className="flex items-center justify-between w-full px-1">
                {[
                    { icon: Mail, label: "Day 1" },
                    { icon: ArrowRight, label: "" },
                    { icon: CheckCircle2, label: "Day 3" },
                    { icon: ArrowRight, label: "" },
                    { icon: MessageSquare, label: "Day 6" }
                ].map((step, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                        <step.icon className={`w-3 h-3 ${i % 2 === 0 ? 'text-primary' : 'text-muted-foreground/30'}`} />
                        {step.label && <span className="text-[8px] text-muted-foreground/50">{step.label}</span>}
                    </div>
                ))}
            </div>
        )
    },
    {
        title: "Sentiment Analysis",
        description: "Instantly categorizes replies: Interested vs Rates too high.",
        icon: Activity,
        color: "accent",
        stats: { value: "<1s", label: "Processing" },
        visual: (
            <div className="grid grid-cols-2 gap-2 w-full">
                <div className="bg-primary/20 p-1.5 rounded text-center border border-primary/30">
                    <p className="text-[8px] font-bold text-primary uppercase">Interested</p>
                    <p className="text-[7px] text-muted-foreground">Send products</p>
                </div>
                <div className="bg-accent p-1.5 rounded text-center border border-accent/20">
                    <p className="text-[8px] font-bold text-accent-foreground uppercase">Negotiation</p>
                    <p className="text-[7px] text-accent-foreground/70">Check budget</p>
                </div>
            </div>
        )
    },
    {
        title: "Warm Handoffs",
        description: "Only interested creators reach your inbox.",
        icon: Users2,
        color: "primary",
        stats: { value: "100%", label: "Qualified" },
        visual: (
            <div className="flex items-center gap-3 w-full bg-muted/30 p-1.5 rounded border border-border">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <Inbox className="w-3 h-3 text-primary" />
                </div>
                <div>
                    <p className="text-[9px] font-bold text-foreground">Creator Interested</p>
                    <p className="text-[8px] text-muted-foreground uppercase font-medium">Ready to post</p>
                </div>
            </div>
        )
    },
    {
        title: "Performance Analytics",
        description: "Real-time A/B testing on subject lines and offers.",
        icon: BarChart3,
        color: "accent",
        stats: { value: "Live", label: "Tracking" },
        visual: (
            <div className="flex items-end gap-1 h-8 w-full justify-center pb-1">
                <div className="w-2 bg-accent-foreground/10 h-3 rounded-t" />
                <div className="w-2 bg-accent-foreground/20 h-5 rounded-t" />
                <div className="w-2 bg-accent-foreground/40 h-4 rounded-t" />
                <div className="w-2 bg-accent-foreground h-7 rounded-t animate-pulse shadow-[0_4px_12px_rgba(var(--foreground),0.1)]" />
            </div>
        )
    }
];

export function FeatureGrid() {
    return (
        <Section id="features" className="relative">
            <SectionHeader
                subtitle="Capabilities"
                title="More Replies. More Creators."
                description="The AI Recruiter handles the manual work so you can focus on building relationships."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                {features.map((feature, index) => (
                    <motion.div
                        key={feature.title}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className="group"
                    >
                        <div className="h-full bg-card rounded-xl border border-border p-5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:hover:shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:border-primary/30 transition-all duration-500 flex flex-col group/card">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-5">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-inner transition-transform duration-500 group-hover/card:scale-110 ${feature.color === 'primary' ? 'bg-primary/20 text-primary' : 'bg-accent text-accent-foreground'
                                    }`}>
                                    <feature.icon className="w-5 h-5" />
                                </div>
                                <div className="text-right">
                                    <p className={`text-xl font-black leading-none ${feature.color === 'primary' ? 'text-primary' : 'text-accent-foreground'
                                        }`}>{feature.stats.value}</p>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1.5 opacity-70">{feature.stats.label}</p>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="mb-5 flex-grow">
                                <h3 className="text-base font-bold text-foreground mb-2 group-hover/card:text-primary transition-colors duration-300">{feature.title}</h3>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    {feature.description}
                                </p>
                            </div>

                            {/* Visual Footer */}
                            <div className="mt-auto pt-4 border-t border-border">
                                {feature.visual}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </Section>
    );
}