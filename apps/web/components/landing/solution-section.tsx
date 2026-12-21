"use client";

import { motion } from "framer-motion";
import { Section } from "./section-wrapper";
import { Button } from "@/components/ui/button";
import {
    Check,
    Zap,
    Brain,
    Target,
    Mail,
    Users,
    Clock,
    Globe,
    Sparkles,
    ArrowRight,
    TrendingUp,
    MessageSquare,
    Calendar,
    Search,
    Linkedin,
    Send,
    UserCheck,
    BarChart3,
    Shield,
    RefreshCw,
    Eye,
    MousePointer,
    Reply,
    CheckCircle2,
    Bot,
    Workflow,
    Database,
    Filter,
    PenTool,
    Play,
    ChevronRight,
    ArrowUpRight,
    Activity,
    Instagram,
    Youtube
} from "lucide-react";

const capabilities = [
    {
        icon: Search,
        title: "Influencer Discovery",
        description: "AI scans thousands of Levanta profiles to find creators that match your brand",
        stats: [
            { label: "Profiles Scanned", value: "10K+" },
            { label: "Data Points", value: "50+" },
            { label: "Match Rate", value: "98.5%" },
        ],
        features: ["Audience analysis", "Engagement checks", "Niche matching"],
        color: "primary",
    },
    {
        icon: PenTool,
        title: "Smart Pitches",
        description: "Every offer is uniquely crafted based on the creator's content style",
        stats: [
            { label: "Personalized", value: "100%" },
            { label: "Deal Types", value: "5+" },
            { label: "Reply Rate", value: "+340%" },
        ],
        features: ["Dynamic offers", "Brand alignment", "Tone matching"],
        color: "accent",
    },
    {
        icon: Workflow,
        title: "Cross-Channel Outreach",
        description: "Coordinated recruiting across Email and Levanta Direct Messages",
        stats: [
            { label: "Channels", value: "2" },
            { label: "Touch Points", value: "7" },
            { label: "Conversion", value: "+180%" },
        ],
        features: ["Email sequences", "Levanta DMs", "Smart timing"],
        color: "primary",
    },
    {
        icon: Brain,
        title: "Deal Negotiation",
        description: "Instantly handles questions, tracks replies, and sends instructions",
        stats: [
            { label: "Auto-Replies", value: "Yes" },
            { label: "Processing", value: "<1s" },
            { label: "Onboarding", value: "Auto" },
        ],
        features: ["Intent detection", "Rate handling", "Instructions"],
        color: "accent",
    },
];

const workflowSteps = [
    {
        step: 1,
        title: "Target Audience",
        description: "Define your ideal creator",
        icon: Target,
        status: "complete",
        metrics: { leads: "12,847", match: "94%" },
    },
    {
        step: 2,
        title: "Analyze Content",
        description: "Deep profile review",
        icon: Search,
        status: "complete",
        metrics: { enriched: "11,234", signals: "847" },
    },
    {
        step: 3,
        title: "Draft Offers",
        description: "Personalized pitches",
        icon: PenTool,
        status: "active",
        metrics: { created: "8,456", variants: "3.2" },
    },
    {
        step: 4,
        title: "Email & DM",
        description: "Multi-channel send",
        icon: Send,
        status: "pending",
        metrics: { scheduled: "6,234", channels: "2" },
    },
    {
        step: 5,
        title: "Onboard",
        description: "Send product instructions",
        icon: CheckCircle2,
        status: "pending",
        metrics: { qualified: "847", booked: "234" },
    },
];

const liveActivities = [
    { action: "Creator found", detail: "TechReviewer_99 - YouTube", time: "now", icon: Youtube, color: "bg-primary" },
    { action: "Pitch crafted", detail: "Mentioning latest video", time: "2s", icon: Sparkles, color: "bg-accent" },
    { action: "Sent Levanta DM", detail: "Invitation to collab", time: "5s", icon: MessageSquare, color: "bg-primary" },
    { action: "Email opened", detail: "SarahStyle - Lifestyle", time: "12s", icon: Eye, color: "bg-accent" },
    { action: "Link clicked", detail: "Product page visited", time: "18s", icon: MousePointer, color: "bg-primary" },
    { action: "Reply: Interested", detail: "Asking for samples", time: "24s", icon: Reply, color: "bg-accent" },
    { action: "Instructions sent", detail: "Shipping info request", time: "31s", icon: CheckCircle2, color: "bg-primary" },
];

export function SolutionSection() {
    return (
        <Section id="solution" className="relative overflow-hidden bg-muted/20">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(var(--primary),0.08),transparent)] pointer-events-none" />
            <div className="absolute top-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-40 -right-40 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

            {/* Section Header */}
            <div className="text-center mb-10 md:mb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <span className="inline-flex items-center gap-1.5 text-[10px] md:text-xs font-bold tracking-widest uppercase text-primary mb-3 px-3 py-1 rounded-full bg-primary/10">
                        <Zap className="w-3 h-3" />
                        The Solution
                    </span>
                </motion.div>
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4"
                >
                    Meet Your AI Recruiter
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto"
                >
                    Your always-on Influencer Recruitment Agent—powered by AI. Handles the entire outreach process so your team only deals with creators ready to post.
                </motion.p>
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-12 gap-4 md:gap-6 mb-8 md:mb-12 items-stretch">
                {/* Left Column - Features List */}
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="lg:col-span-4 space-y-4"
                >
                    {/* AI Agent Card */}
                    <div className="bg-primary text-primary-foreground rounded-xl p-5 md:p-6 relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                        <div className="relative">
                            <div className="flex items-center gap-3 mb-5">
                                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner">
                                    <Bot className="w-6 h-6 text-primary-foreground" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold">CreatorPulse AI Agent</h3>
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-primary-foreground/50 animate-pulse" />
                                        <span className="text-[10px] text-primary-foreground/70">Recruiting 24/7</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-5">
                                {[
                                    { label: "Creators Found", value: "2,847" },
                                    { label: "Invites Sent", value: "12,456" },
                                    { label: "Response Rate", value: "34.2%" },
                                    { label: "Joined", value: "147" },
                                ].map((stat, i) => (
                                    <div key={i} className="bg-white/10 rounded-xl p-3 border border-white/5 backdrop-blur-sm">
                                        <p className="text-xl font-bold">{stat.value}</p>
                                        <p className="text-[9px] text-primary-foreground/60 uppercase tracking-wider">{stat.label}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex gap-2">
                                <Button size="sm" className="flex-1 h-10 text-xs bg-white text-primary hover:bg-white/90">
                                    <Play className="w-3.5 h-3.5 mr-1.5" />
                                    Watch Demo
                                </Button>
                                <Button size="sm" variant="outline" className="h-10 text-xs border-white/20 text-white bg-transparent hover:bg-white/10 px-4">
                                    <Activity className="w-3.5 h-3.5" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Key Benefits */}
                    <div className="bg-card rounded-xl border border-border p-4 md:p-5 shadow-sm">
                        <h4 className="text-xs font-bold text-foreground mb-4 flex items-center gap-2 uppercase tracking-widest">
                            <Shield className="w-3.5 h-3.5 text-primary" />
                            Platform Benefits
                        </h4>
                        <div className="space-y-2.5">
                            {[
                                { text: "No manual messaging", metric: "Auto" },
                                { text: "Follow-ups included", metric: "100%" },
                                { text: "Levanta integrated", metric: "Yes" },
                                { text: "Instant instructions", metric: "<1s" },
                                { text: "Scalable recruiting", metric: "∞" },
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.3 + i * 0.05 }}
                                    className="flex items-center justify-between p-2.5 rounded-xl transition-all border border-transparent hover:border-border hover:bg-muted/50 group"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-5 h-5 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Check className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">{item.text}</span>
                                    </div>
                                    <span className="text-[9px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                                        {item.metric}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Right Column - Live Dashboard */}
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="lg:col-span-8 flex flex-col"
                >
                    <div className="bg-card rounded-xl border border-border overflow-hidden flex-1 flex flex-col shadow-sm">
                        {/* Dashboard Header */}
                        <div className="h-12 border-b border-border flex items-center justify-between px-4 bg-muted/30">
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 rounded-lg bg-primary/10">
                                    <Activity className="w-4 h-4 text-primary" />
                                </div>
                                <span className="text-xs font-bold text-foreground">Recruiting Pipeline Intelligence</span>
                                <span className="hidden sm:flex items-center gap-1.5 text-[10px] font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full border border-primary/20">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                    LIVE MONITORING
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] text-muted-foreground font-medium">Levanta Sync: Active</span>
                                <RefreshCw className="w-3.5 h-3.5 text-muted-foreground animate-spin" />
                            </div>
                        </div>

                        {/* Workflow Pipeline */}
                        <div className="p-5 border-b border-border bg-gradient-to-r from-primary/5 via-transparent to-accent/5">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Outreach Workflow</h4>
                                <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full font-medium">5 Sequential Stages</span>
                            </div>
                            <div className="flex items-center gap-2 md:gap-4 lg:gap-6">
                                {workflowSteps.map((step, i) => (
                                    <div key={i} className="flex-1 flex flex-col items-center">
                                        <div className="flex items-center w-full relative">
                                            {i < workflowSteps.length - 1 && (
                                                <div className={`absolute left-1/2 w-full h-[2px] top-1/2 -translate-y-1/2 z-0 ${step.status === 'complete' ? 'bg-primary' : 'bg-muted'
                                                    }`} />
                                            )}
                                            <div className={`relative z-10 w-9 h-9 md:w-11 md:h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm transition-all duration-500 ${step.status === 'complete' ? 'bg-primary text-primary-foreground' :
                                                step.status === 'active' ? 'bg-primary shadow-lg shadow-primary/20 text-primary-foreground animate-pulse' :
                                                    'bg-muted text-muted-foreground border border-border'
                                                }`}>
                                                {step.status === 'complete' ? (
                                                    <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
                                                ) : (
                                                    <step.icon className="w-4 h-4 md:w-5 md:h-5" />
                                                )}
                                            </div>
                                        </div>
                                        <div className="mt-3 text-center">
                                            <p className="text-[10px] md:text-[11px] font-bold text-foreground leading-tight">{step.title}</p>
                                            <p className="text-[8px] md:text-[9px] font-medium text-primary mt-0.5">{step.metrics.leads || step.metrics.enriched || step.metrics.created || step.metrics.scheduled || step.metrics.qualified}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Content Grid */}
                        <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border flex-1">
                            {/* Live Activity Feed */}
                            <div className="p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-xs font-bold text-foreground flex items-center gap-2 uppercase tracking-tight">
                                        <Zap className="w-3.5 h-3.5 text-primary" />
                                        Task Execution
                                    </h4>
                                    <span className="text-[9px] font-bold text-muted-foreground uppercase bg-muted px-1.5 py-0.5 rounded">Real-time</span>
                                </div>
                                <div className="space-y-2 lg:max-h-[280px] overflow-y-auto pr-1 custom-scrollbar">
                                    {liveActivities.map((activity, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: 10 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: 0.4 + i * 0.05 }}
                                            className="flex items-center gap-3 p-2.5 rounded-xl border border-transparent hover:border-border hover:bg-muted/50 transition-all group"
                                        >
                                            <div className={`w-7 h-7 md:w-8 md:h-8 rounded-lg ${activity.color} flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform`}>
                                                <activity.icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] md:text-[11px] font-bold text-foreground truncate">{activity.action}</p>
                                                <p className="text-[9px] text-muted-foreground truncate">{activity.detail}</p>
                                            </div>
                                            <span className="text-[9px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded flex-shrink-0">{activity.time}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>

                            {/* Current Task */}
                            <div className="p-5 bg-muted/10">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-xs font-bold text-foreground flex items-center gap-2 uppercase tracking-tight">
                                        <Brain className="w-3.5 h-3.5 text-accent" />
                                        Contextual Generation
                                    </h4>
                                    <span className="flex items-center gap-1.5 text-[9px] font-bold text-primary uppercase">
                                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                        Processing
                                    </span>
                                </div>

                                {/* Current Email Being Generated */}
                                <div className="bg-card rounded-xl p-4 border border-border shadow-sm mb-4 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
                                    <div className="flex items-center gap-3 mb-4 relative z-10">
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20">
                                            SC
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-bold text-foreground">Sarah Chen</p>
                                            <p className="text-[9px] text-muted-foreground font-medium font-mono uppercase">LIFESTYLE CREATOR</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2.5 relative z-10">
                                        {[
                                            { label: "Channel", width: "w-3/4" },
                                            { label: "Pitch", width: "w-full" },
                                            { label: "Offer", width: "w-4/5" },
                                        ].map((line, i) => (
                                            <div key={i} className="flex items-center gap-3">
                                                <span className="text-[9px] text-muted-foreground font-bold w-12 uppercase tracking-tighter">{line.label}:</span>
                                                <div className={`h-2.5 bg-muted rounded-full animate-pulse ${line.width}`} style={{ animationDelay: `${i * 0.15}s` }} />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-border flex items-center justify-between relative z-10">
                                        <span className="text-[9px] font-bold text-primary uppercase tracking-tight">Learning from recent posts...</span>
                                        <div className="w-5 h-5 flex items-center justify-center">
                                            <div className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                        </div>
                                    </div>
                                </div>

                                {/* Personalization Signals */}
                                <div className="space-y-3">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Data Signals</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            "YouTube: 50K Subs",
                                            "Niche: Tech",
                                            "Levanta Active",
                                            "High Engagement",
                                            "Recent Review Video",
                                            "Email Verified",
                                        ].map((tag, i) => (
                                            <span key={i} className="text-[9px] font-bold px-2 py-1 rounded-lg bg-card border border-border text-foreground hover:bg-primary/5 hover:text-primary hover:border-primary/20 transition-colors cursor-default">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Balanced Footer Stats to fill empty space */}
                        <div className="bg-muted px-5 py-4 border-t border-border grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: "Creator Fit Score", value: "94/100", icon: Target },
                                { label: "Positive Signal Density", value: "High", icon: BarChart3 },
                                { label: "Delivery Success Rate", value: "99.9%", icon: Shield },
                                { label: "Onboarding Rate", value: "A+", icon: UserCheck },
                            ].map((stat, i) => (
                                <div key={i} className="flex flex-col gap-0.5">
                                    <div className="flex items-center gap-1.5">
                                        <stat.icon className="w-3 h-3 text-primary" />
                                        <span className="text-[8px] md:text-[9px] font-bold text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                                    </div>
                                    <p className="text-sm font-black text-foreground">{stat.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Capability Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                {capabilities.map((cap, index) => (
                    <motion.div
                        key={cap.title}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        className="group"
                    >
                        <div className="h-full bg-card rounded-xl border border-border overflow-hidden hover:border-primary/30 hover:shadow-2xl transition-all duration-500">
                            {/* Card Header */}
                            <div className="p-4 md:p-5 border-b border-border">
                                <div className="flex items-start justify-between mb-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform ${cap.color === 'primary' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'
                                        }`}>
                                        <cap.icon className="w-5 h-5" />
                                    </div>
                                    <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                </div>
                                <h3 className={`text-sm md:text-base font-bold text-foreground mb-1 transition-colors ${cap.color === 'primary' ? 'group-hover:text-primary' : 'group-hover:text-accent'
                                    }`}>{cap.title}</h3>
                                <p className="text-[10px] md:text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{cap.description}</p>
                            </div>

                            {/* Stats */}
                            <div className="p-4 md:p-5 bg-muted/20">
                                <div className="grid grid-cols-3 gap-2 mb-4">
                                    {cap.stats.map((stat, i) => (
                                        <div key={i} className="text-center">
                                            <p className={`text-sm md:text-base font-black ${cap.color === 'primary' ? 'text-primary' : 'text-accent'
                                                }`}>{stat.value}</p>
                                            <p className="text-[7px] md:text-[8px] font-bold text-muted-foreground uppercase opacity-70">{stat.label}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {cap.features.map((feature, i) => (
                                        <span key={i} className="text-[8px] font-bold px-2 py-1 rounded-full bg-card border border-border text-muted-foreground group-hover:text-foreground transition-colors">
                                            {feature}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* CTA Banner */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.8 }}
                className="mt-10 md:mt-16 relative group"
            >
                <div className="absolute inset-0 bg-primary rounded-2xl md:rounded-3xl shadow-2xl shadow-primary/20 transition-all duration-500 group-hover:scale-[1.01]" />
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDIwIEwgMjAgMjAgMjAgMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20 rounded-2xl md:rounded-3xl" />
                <div className="relative px-6 md:px-12 py-8 md:py-14 flex flex-col lg:flex-row items-center justify-between gap-8 md:gap-12">
                    <div className="text-center lg:text-left">
                        <h3 className="text-xl md:text-3xl lg:text-4xl font-black text-primary-foreground mb-4 leading-tight">Scale your influencer program<br /><span className="text-primary-foreground/60 italic font-medium">without adding headcount</span></h3>
                        <p className="text-sm md:text-base text-primary-foreground/80 max-w-xl font-medium">
                            Join 2,847+ brands using CreatorPulse AI to recruit top-tier creators while they sleep.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                        <Button size="lg" className="h-12 md:h-16 bg-white text-primary hover:bg-white/95 text-base font-black shadow-2xl shadow-black/20 w-full sm:w-auto px-10 transition-all active:scale-95">
                            Start Free Trial
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                        <Button size="lg" variant="outline" className="h-12 md:h-16 border-white/30 text-white bg-transparent hover:bg-white/10 text-base font-bold w-full sm:w-auto px-8 backdrop-blur-md">
                            Book Strategy Call
                        </Button>
                    </div>
                </div>
            </motion.div>
        </Section>
    );
}