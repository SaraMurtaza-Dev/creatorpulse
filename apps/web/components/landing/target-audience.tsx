"use client";

import { motion, Variants } from "framer-motion";
import { Section } from "./section-wrapper";
import {
    Building2,
    Target,
    Users,
    Briefcase,
    ArrowUpRight,
    Zap,
    TrendingUp,
    Clock,
    Mail,
    CheckCircle2,
} from "lucide-react";

const audiences = [
    {
        icon: Building2,
        title: "DTC Brands",
        subtitle: "Scale revenue",
        description: "Automate creator recruiting and get your product in front of millions.",
        painPoints: ["High agency fees", "Manual searching", "Ghosting"],
        useCases: ["Product seeding", "Affiliate recruiting", "Brand awareness"],
        stat: { value: "3x", label: "ROI Growth" },
        color: "primary",
    },
    {
        icon: Target,
        title: "Marketing Agencies",
        subtitle: "Manage more clients",
        description: "Handle influencer outreach for 10x more clients without hiring more staff.",
        painPoints: ["Low margins", "Staff burnout", "Limited bandwidth"],
        useCases: ["Client delivery", "Talent scouting", "Campaign scaling"],
        stat: { value: "10x", label: "Capacity" },
        color: "accent",
    },
    {
        icon: Briefcase,
        title: "SaaS Affiliate Managers",
        subtitle: "Recruit partners",
        description: "Find B2B creators to drive qualified leads and demos for your software.",
        painPoints: ["Hard to find tech creators", "Low reply rates", "Manual onboarding"],
        useCases: ["Affiliate recruitment", "Tech partnerships", "Review videos"],
        stat: { value: "40%", label: "More Partners" },
        color: "primary",
    },
    {
        icon: Users,
        title: "Solo Founders",
        subtitle: "Launch fast",
        description: "Build an influencer program from scratch without a marketing team.",
        painPoints: ["No time", "Limited budget", "Knowledge gap"],
        useCases: ["Launch buzz", "UGC creation", "Early traction"],
        stat: { value: "<2h", label: "/week spent" },
        color: "accent",
    },
];

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.5,
            ease: [0.25, 0.46, 0.45, 0.94],
        },
    },
};

export function TargetAudience() {
    return (
        <Section id="audience" className="relative overflow-hidden bg-primary/5 dark:bg-primary/10">
            {/* Background Elements */}
            <div className="absolute inset-0 -z-10">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-50" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                        <Zap className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium text-foreground/80">
                            Built for Influencer Marketing
                        </span>
                    </div>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
                        Who Is This{" "}
                        <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                            For?
                        </span>
                    </h2>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                        If finding creators matters to your growth—this is for you.
                        Scale your program without adding headcount.
                    </p>
                </motion.div>

                {/* Cards Grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6"
                >
                    {audiences.map((audience, index) => (
                        <motion.div
                            key={index}
                            variants={cardVariants}
                            whileHover={{ y: -4, transition: { duration: 0.2 } }}
                            className="group relative"
                        >
                            <div
                                className={`
                                    relative h-full p-6 lg:p-8 rounded-2xl lg:rounded-3xl
                                    bg-card
                                    border border-border
                                    hover:border-primary/30
                                    shadow-sm hover:shadow-xl
                                    transition-all duration-300
                                    overflow-hidden
                                `}
                            >
                                {/* Gradient Background */}
                                <div
                                    className={`absolute inset-0 bg-gradient-to-br ${audience.color === 'primary' ? 'from-primary/5 to-transparent' : 'from-accent/50 to-transparent dark:from-accent/10'} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                                />

                                {/* Content */}
                                <div className="relative z-10">
                                    {/* Top Row: Icon, Title, Stat */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`
                                                    w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl
                                                    ${audience.color === 'primary' ? 'bg-primary/10' : 'bg-accent'}
                                                    flex items-center justify-center
                                                    group-hover:scale-110 transition-transform duration-300
                                                `}
                                            >
                                                <audience.icon
                                                    className={`w-5 h-5 lg:w-6 lg:h-6 ${audience.color === 'primary' ? 'text-primary' : 'text-accent-foreground'}`}
                                                />
                                            </div>
                                            <div>
                                                <h3 className="text-base lg:text-lg font-bold text-foreground leading-tight">
                                                    {audience.title}
                                                </h3>
                                                <p className="text-xs lg:text-sm text-muted-foreground">
                                                    {audience.subtitle}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Stat Badge */}
                                        <div className="flex flex-col items-end">
                                            <span
                                                className={`text-xl lg:text-2xl font-bold ${audience.color === 'primary' ? 'text-primary' : 'text-accent-foreground'}`}
                                            >
                                                {audience.stat.value}
                                            </span>
                                            <span className="text-[10px] lg:text-xs text-muted-foreground/60 uppercase tracking-wider">
                                                {audience.stat.label}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                                        {audience.description}
                                    </p>

                                    {/* Divider */}
                                    <div className="h-px bg-border mb-4" />

                                    {/* Bottom Section: Pain Points & Use Cases */}
                                    <div className="grid grid-cols-2 gap-4">
                                        {/* Pain Points */}
                                        <div>
                                            <p className="text-[10px] lg:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                                                Pain Points
                                            </p>
                                            <ul className="space-y-1">
                                                {audience.painPoints.map((point, i) => (
                                                    <li
                                                        key={i}
                                                        className="flex items-center gap-1.5 text-[11px] lg:text-xs text-muted-foreground/80"
                                                    >
                                                        <span className="w-1 h-1 rounded-full bg-border flex-shrink-0" />
                                                        {point}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Use Cases */}
                                        <div>
                                            <p className="text-[10px] lg:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                                                Use Cases
                                            </p>
                                            <ul className="space-y-1">
                                                {audience.useCases.map((useCase, i) => (
                                                    <li
                                                        key={i}
                                                        className="flex items-center gap-1.5 text-[11px] lg:text-xs text-muted-foreground/80"
                                                    >
                                                        <CheckCircle2
                                                            className={`w-3 h-3 flex-shrink-0 ${audience.color === 'primary' ? 'text-primary' : 'text-accent-foreground'}`}
                                                        />
                                                        {useCase}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>

                                    {/* Hover Arrow */}
                                    <div
                                        className={`
                                            absolute bottom-6 right-6 lg:bottom-8 lg:right-8
                                            w-8 h-8 rounded-full
                                            ${audience.color === 'primary' ? 'bg-primary/10' : 'bg-accent'}
                                            flex items-center justify-center
                                            opacity-0 group-hover:opacity-100
                                            translate-x-2 group-hover:translate-x-0
                                            transition-all duration-300
                                        `}
                                    >
                                        <ArrowUpRight
                                            className={`w-4 h-4 ${audience.color === 'primary' ? 'text-primary' : 'text-accent-foreground'}`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Bottom Stats Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="mt-12 lg:mt-16"
                >
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { icon: Mail, value: "10M+", label: "Invites Sent" },
                            { icon: TrendingUp, value: "45%", label: "Avg. Reply Rate" },
                            { icon: Users, value: "2,500+", label: "Active Brands" },
                            { icon: Clock, value: "< 2min", label: "Setup Time" },
                        ].map((stat, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 border border-border"
                            >
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    <stat.icon className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-lg lg:text-xl font-bold text-foreground">
                                        {stat.value}
                                    </p>
                                    <p className="text-[10px] lg:text-xs text-muted-foreground">
                                        {stat.label}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </Section>
    );
}