"use client";

import { motion } from "framer-motion";
import { Section, SectionHeader } from "./section-wrapper";
import {
    XCircle,
    TrendingDown,
    DollarSign,
    Clock,
    AlertTriangle,
    ArrowDown,
    Users,
    Mail,
    Calendar,
    Target,
    Zap,
    BarChart3,
    X,
    Minus,
    ChevronRight,
    AlertCircle,
    Timer,
    UserX,
    MailX,
    CalendarX,
    TrendingUp,
    ArrowRight,
} from "lucide-react";

const problems = [
    {
        icon: DollarSign,
        title: "High Agency Fees",
        description: "Agencies charge $5k-$10k/month just to manage influencer outreach for you",
        stat: "$60K+",
        statLabel: "wasted annually",
        metrics: [
            { label: "Agency Retainer", value: "$5K/mo" },
            { label: "Placement Fees", value: "20%" },
            { label: "Setup Costs", value: "$2K" },
        ],
        trend: "-45%",
        trendLabel: "margin impact",
        color: "red",
    },
    {
        icon: Clock,
        title: "Manual DMs",
        description: "Marketing managers spend 20+ hours/week manually messaging creators",
        stat: "20h+",
        statLabel: "lost weekly",
        metrics: [
            { label: "Finding Creators", value: "8h" },
            { label: "Sending DMs", value: "7h" },
            { label: "Follow-ups", value: "5h" },
        ],
        trend: "50%",
        trendLabel: "productivity loss",
        color: "orange",
    },
    {
        icon: MailX,
        title: "Ghosting",
        description: "Generic copy-paste messages to creators get <2% reply rates",
        stat: "<2%",
        statLabel: "reply rate",
        metrics: [
            { label: "DMs Sent", value: "100" },
            { label: "Seen", value: "40" },
            { label: "Replies", value: "2" },
        ],
        trend: "98%",
        trendLabel: "efforts wasted",
        color: "red",
    },
    {
        icon: CalendarX,
        title: "Dropped Deals",
        description: "Great creators are lost because you forgot to send the 3rd follow-up",
        stat: "70%",
        statLabel: "deals lost",
        metrics: [
            { label: "Avg Follow-ups", value: "1.2" },
            { label: "Required", value: "4+" },
            { label: "Gap", value: "-65%" },
        ],
        trend: "$10K",
        trendLabel: "value lost/mo",
        color: "red",
    },
];

const comparisonData = [
    { metric: "Cost per Recruit", traditional: "$800", ai: "$12", improvement: "98%" },
    { metric: "Time to First Post", traditional: "6 weeks", ai: "1 week", improvement: "6x" },
    { metric: "Reply Rate", traditional: "2%", ai: "34%", improvement: "17x" },
    { metric: "Weekly Outreach", traditional: "50 DMs", ai: "2,000+", improvement: "40x" },
    { metric: "Platform Coverage", traditional: "Single", ai: "Multi", improvement: "All" },
];

export function ProblemSection() {
    return (
        <Section id="problems" className="relative bg-muted/30 dark:bg-muted/10 overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_25%_50%,rgba(var(--primary),0.05),transparent)] pointer-events-none -z-10" />
            <div className="absolute top-20 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none -z-10" />
            <div className="absolute bottom-20 -left-40 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none -z-10" />

            <SectionHeader
                subtitle="The Recruitment Crisis"
                title="Influencer Recruiting is Broken"
                description="Manual outreach is expensive, time-consuming, and ignored by top creators."
            />

            {/* Problem Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-12">
                {problems.map((problem, index) => (
                    <motion.div
                        key={problem.title}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                        className="group"
                    >
                        <div className="h-full bg-card rounded-xl border border-border overflow-hidden hover:border-destructive/30 hover:shadow-lg hover:shadow-destructive/5 transition-all duration-300">
                            {/* Card Header */}
                            <div className="p-3 md:p-4 border-b border-border">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary">
                                        <problem.icon className="w-4 h-4 md:w-5 md:h-5" />
                                    </div>
                                    <div className="flex items-center gap-1 text-[9px] md:text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                                        <TrendingDown className="w-2.5 h-2.5" />
                                        {problem.trend}
                                    </div>
                                </div>
                                <h3 className="text-sm md:text-base font-bold text-card-foreground mb-1">{problem.title}</h3>
                                <p className="text-[10px] md:text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{problem.description}</p>
                            </div>

                            {/* Main Stat */}
                            <div className="px-3 md:px-4 py-3 md:py-4 bg-muted/30">
                                <div className="flex items-end gap-1 mb-1">
                                    <span className="text-2xl md:text-3xl font-bold tracking-tight text-primary">{problem.stat}</span>
                                    <span className="text-[9px] md:text-[10px] text-muted-foreground pb-1">{problem.statLabel}</span>
                                </div>

                                {/* Mini Metrics */}
                                <div className="space-y-1.5 mt-3">
                                    {problem.metrics.map((metric, i) => (
                                        <div key={i} className="flex items-center justify-between">
                                            <span className="text-[9px] md:text-[10px] text-muted-foreground">{metric.label}</span>
                                            <span className="text-[9px] md:text-[10px] font-medium text-foreground">{metric.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Trend Footer */}
                            <div className="px-3 md:px-4 py-2 border-t border-border flex items-center justify-between">
                                <span className="text-[8px] md:text-[9px] text-muted-foreground">{problem.trendLabel}</span>
                                <AlertTriangle className="w-3 h-3 text-primary/70" />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Impact Visualization */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="relative bg-card rounded-xl md:rounded-2xl border border-border overflow-hidden mb-8 md:mb-12"
            >
                <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border">
                    {/* Left - Traditional Way */}
                    <div className="p-4 md:p-6">
                        <div className="flex items-center gap-2 mb-4 md:mb-6">
                            <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                                <X className="w-4 h-4 text-destructive" />
                            </div>
                            <div>
                                <h4 className="text-xs md:text-sm font-semibold text-card-foreground">Manual Recruiting</h4>
                                <p className="text-[9px] md:text-[10px] text-muted-foreground">Slow & Expensive</p>
                            </div>
                        </div>

                        {/* Workflow Visualization */}
                        <div className="space-y-2 md:space-y-3">
                            {[
                                { step: "Scroll Instagram", time: "3-4 hours", status: "boring", icon: Users },
                                { step: "Manual DMs", time: "1-2 hours", status: "spammy", icon: Mail },
                                { step: "Wait for Reply", time: "Days/Weeks", status: "slow", icon: Target },
                                { step: "Negotiate Rates", time: "Back & forth", status: "stressful", icon: Calendar },
                                { step: "One Creator Joined", time: "2 weeks later", status: "low ROI", icon: CalendarX },
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.5 + i * 0.05 }}
                                    className="flex items-center gap-2 md:gap-3"
                                >
                                    <div className="w-6 h-6 md:w-7 md:h-7 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                                        <item.icon className="w-3 h-3 md:w-3.5 md:h-3.5 text-muted-foreground" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="h-6 md:h-7 bg-muted rounded-md flex items-center px-2 md:px-3 justify-between">
                                            <span className="text-[9px] md:text-[10px] font-medium text-foreground/80">{item.step}</span>
                                            <span className="text-[8px] md:text-[9px] text-muted-foreground">{item.time}</span>
                                        </div>
                                    </div>
                                    <span className="text-[8px] md:text-[9px] px-1.5 py-0.5 rounded bg-destructive/10 text-destructive flex-shrink-0">{item.status}</span>
                                </motion.div>
                            ))}
                        </div>

                        {/* Result */}
                        <div className="mt-4 md:mt-6 p-2.5 md:p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] md:text-[11px] font-medium text-destructive">Monthly Result</span>
                                <TrendingDown className="w-3.5 h-3.5 text-destructive" />
                            </div>
                            <div className="grid grid-cols-3 gap-2 md:gap-3">
                                <div className="text-center">
                                    <p className="text-lg md:text-xl font-bold text-destructive">4</p>
                                    <p className="text-[8px] md:text-[9px] text-muted-foreground">Creatos Signed</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg md:text-xl font-bold text-destructive">$800</p>
                                    <p className="text-[8px] md:text-[9px] text-muted-foreground">Cost/Creator</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg md:text-xl font-bold text-destructive">1.5%</p>
                                    <p className="text-[8px] md:text-[9px] text-muted-foreground">Reply Rate</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right - CreatorPulse AI Way */}
                    <div className="p-4 md:p-6 bg-primary/5">
                        <div className="flex items-center gap-2 mb-4 md:mb-6">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Zap className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                                <h4 className="text-xs md:text-sm font-semibold text-card-foreground">CreatorPulse AI Agent</h4>
                                <p className="text-[9px] md:text-[10px] text-primary">Automated & Scalable</p>
                            </div>
                        </div>

                        {/* Workflow Visualization */}
                        <div className="space-y-2 md:space-y-3">
                            {[
                                { step: "Scan Levanta", time: "Instant", status: "auto", icon: Users },
                                { step: "Personalized Pitches", time: "AI Generated", status: "smart", icon: Mail },
                                { step: "Email + Lead DM", time: "2,000+/day", status: "scalable", icon: Target },
                                { step: "Auto Follow-up", time: "100% coverage", status: "consistent", icon: Calendar },
                                { step: "Creator Onboarded", time: "40+/week", status: "high", icon: Calendar },
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.5 + i * 0.05 }}
                                    className="flex items-center gap-2 md:gap-3"
                                >
                                    <div className="w-6 h-6 md:w-7 md:h-7 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <item.icon className="w-3 h-3 md:w-3.5 md:h-3.5 text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="h-6 md:h-7 bg-primary/5 rounded-md flex items-center px-2 md:px-3 justify-between border border-primary/10">
                                            <span className="text-[9px] md:text-[10px] font-medium text-foreground">{item.step}</span>
                                            <span className="text-[8px] md:text-[9px] text-primary">{item.time}</span>
                                        </div>
                                    </div>
                                    <span className="text-[8px] md:text-[9px] px-1.5 py-0.5 rounded bg-primary/10 text-primary flex-shrink-0">{item.status}</span>
                                </motion.div>
                            ))}
                        </div>

                        {/* Result */}
                        <div className="mt-4 md:mt-6 p-2.5 md:p-3 rounded-lg bg-primary/10 border border-primary/20">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] md:text-[11px] font-medium text-primary">Monthly Result</span>
                                <TrendingUp className="w-3.5 h-3.5 text-primary" />
                            </div>
                            <div className="grid grid-cols-3 gap-2 md:gap-3">
                                <div className="text-center">
                                    <p className="text-lg md:text-xl font-bold text-primary">160+</p>
                                    <p className="text-[8px] md:text-[9px] text-muted-foreground">Creators Signed</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg md:text-xl font-bold text-primary">$12</p>
                                    <p className="text-[8px] md:text-[9px] text-muted-foreground">Cost/Creator</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg md:text-xl font-bold text-primary">34%</p>
                                    <p className="text-[8px] md:text-[9px] text-muted-foreground">Reply Rate</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Comparison Table */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="bg-card rounded-xl border border-border overflow-hidden"
            >
                <div className="p-3 md:p-4 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-muted-foreground" />
                        <h4 className="text-[11px] md:text-xs font-semibold text-foreground">Performance Comparison</h4>
                    </div>
                    <span className="text-[9px] text-muted-foreground">Traditional vs CreatorPulse AI</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="text-left text-[9px] md:text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 md:px-4 py-2.5">Metric</th>
                                <th className="text-center text-[9px] md:text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-2 md:px-4 py-2.5">
                                    <div className="flex items-center justify-center gap-1">
                                        <X className="w-2.5 h-2.5 text-destructive" />
                                        Manual
                                    </div>
                                </th>
                                <th className="text-center text-[9px] md:text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-2 md:px-4 py-2.5">
                                    <div className="flex items-center justify-center gap-1">
                                        <Zap className="w-2.5 h-2.5 text-primary" />
                                        CreatorPulse AI
                                    </div>
                                </th>
                                <th className="text-center text-[9px] md:text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 md:px-4 py-2.5">Improvement</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {comparisonData.map((row, i) => (
                                <motion.tr
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.6 + i * 0.05 }}
                                    className="hover:bg-muted/30"
                                >
                                    <td className="px-3 md:px-4 py-2.5 md:py-3">
                                        <span className="text-[10px] md:text-[11px] font-medium text-foreground">{row.metric}</span>
                                    </td>
                                    <td className="px-2 md:px-4 py-2.5 md:py-3 text-center">
                                        <span className="text-[10px] md:text-[11px] text-primary/70 font-medium">{row.traditional}</span>
                                    </td>
                                    <td className="px-2 md:px-4 py-2.5 md:py-3 text-center">
                                        <span className="text-[10px] md:text-[11px] text-primary font-medium">{row.ai}</span>
                                    </td>
                                    <td className="px-3 md:px-4 py-2.5 md:py-3 text-center">
                                        <span className="inline-flex items-center gap-0.5 text-[9px] md:text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                            <TrendingUp className="w-2.5 h-2.5" />
                                            {row.improvement}
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Quote Banner */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.7 }}
                className="mt-8 md:mt-12 relative"
            >
                <div className="absolute inset-0 bg-primary rounded-xl md:rounded-2xl pointer-events-none -z-0" />
                <div className="relative p-6 md:p-8 text-center">
                    <div className="flex justify-center mb-3 md:mb-4">
                        <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                                <AlertCircle key={i} className="w-3 h-3 md:w-4 md:h-4 text-primary-foreground/50" />
                            ))}
                        </div>
                    </div>
                    <p className="text-base md:text-lg lg:text-xl font-medium text-primary-foreground max-w-3xl mx-auto leading-relaxed">
                        &quot;Your marketing team spends 20+ hours a week chasing creators instead of creating strategy.
                        That&apos;s <span className="text-primary-foreground underline underline-offset-4 decoration-primary-foreground/30 font-bold">1,000+ hours wasted</span> every year.&quot;
                    </p>
                    <div className="mt-4 md:mt-6 flex items-center justify-center gap-4 md:gap-6 text-[10px] md:text-xs text-primary-foreground/70">
                        <div className="flex items-center gap-1.5">
                            <Timer className="w-3 h-3 md:w-3.5 md:h-3.5" />
                            <span>80+ hours wasted monthly</span>
                        </div>
                        <div className="hidden sm:block w-1 h-1 rounded-full bg-primary-foreground/30" />
                        <div className="flex items-center gap-1.5">
                            <UserX className="w-3 h-3 md:w-3.5 md:h-3.5" />
                            <span>67% Manager burnout rate</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        </Section>
    );
}