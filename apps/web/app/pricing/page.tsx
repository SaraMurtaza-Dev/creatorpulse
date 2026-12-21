"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    Check,
    ArrowRight,
    Zap,
    Target,
    Crown,
    Minus,
    HelpCircle,
    ShieldCheck,
    Sparkles,
    Users,
    Mail,
    BarChart3,
    Globe,
    Lock,
    Headphones,
    ChevronDown,
    Star,
    Building2,
    Rocket,
    X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/dashboard/logo";

const plans = [
    {
        id: "starter",
        name: "Starter",
        tagline: "For solo founders & creators",
        monthlyPrice: 49,
        yearlyPrice: 39,
        description: "Perfect for launching your first influencer campaign.",
        icon: Zap,
        iconBg: "bg-muted/50",
        iconColor: "text-muted-foreground",
        cta: "Get Started",
        features: [
            { text: "500 creator invites/month", highlight: false },
            { text: "1 AI Recruiting Agent", highlight: false },
            { text: "Basic niche matching", highlight: false },
            { text: "Levanta integration", highlight: false },
            { text: "Email support", highlight: false },
            { text: "7-day data retention", highlight: false },
            { text: "Basic reporting", highlight: false },
        ],
        limitations: ["No Levanta DM automation", "No Deep Content Analysis", "No custom training"],
    },
    {
        id: "professional",
        name: "Professional",
        tagline: "Most popular for growing brands",
        monthlyPrice: 199,
        yearlyPrice: 159,
        description: "Scale your program with advanced AI recruiting tools.",
        icon: Target,
        iconBg: "bg-primary/10",
        iconColor: "text-primary",
        popular: true,
        cta: "Get Started",
        features: [
            { text: "5,000 creator invites/month", highlight: true },
            { text: "5 AI Recruiting Agents", highlight: true },
            { text: "Deep Content Analysis", highlight: false },
            { text: "Bi-directional Levanta sync", highlight: false },
            { text: "Levanta DM automation", highlight: true },
            { text: "24/7 priority support", highlight: false },
            { text: "Custom offer sequences", highlight: false },
            { text: "Cross-channel campaigns", highlight: true },
            { text: "Team collaboration", highlight: false },
            { text: "30-day data retention", highlight: false },
            { text: "ROI analytics", highlight: false },
        ],
        limitations: ["No SSO/SAML", "No custom NLP"],
    },
    {
        id: "enterprise",
        name: "Enterprise",
        tagline: "For agencies & large platforms",
        monthlyPrice: 499,
        yearlyPrice: 399,
        description: "Unlimited scale with enterprise-grade security.",
        icon: Crown,
        iconBg: "bg-secondary/10",
        iconColor: "text-secondary",
        cta: "Contact Sales",
        features: [
            { text: "Unlimited invites", highlight: true },
            { text: "Unlimited AI Agents", highlight: true },
            { text: "Real-time fit scoring", highlight: false },
            { text: "Custom API integration", highlight: false },
            { text: "Omnichannel automation", highlight: true },
            { text: "Dedicated success manager", highlight: true },
            { text: "Custom voice training", highlight: true },
            { text: "SSO/SAML authentication", highlight: false },
            { text: "99.9% uptime SLA", highlight: false },
            { text: "Audit logs & reports", highlight: false },
            { text: "Private cloud option", highlight: false },
            { text: "Unlimited data retention", highlight: false },
            { text: "Quarterly business reviews", highlight: false },
        ],
        limitations: [],
    },
];

function PriceDisplay({ value, popular }: { value: number; popular?: boolean }) {
    return (
        <div className="flex items-baseline gap-1 overflow-hidden h-[48px]">
            <span className={`text-3xl font-bold tracking-tight ${popular ? "text-primary-foreground" : "text-foreground"}`}>$</span>
            <div className="relative flex flex-col h-full">
                <AnimatePresence mode="wait">
                    <motion.span
                        key={value}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className={`text-3xl md:text-4xl font-black tracking-tight ${popular ? "text-primary-foreground" : "text-foreground"}`}
                    >
                        {value}
                    </motion.span>
                </AnimatePresence>
            </div>
            <span className={`text-[10px] font-black uppercase tracking-wider self-end pb-2 ${popular ? "text-primary-foreground/50" : "text-muted-foreground"}`}>/mo</span>
        </div>
    );
}

const faqs = [
    {
        q: "How does the free trial work?",
        a: "Start with a 14-day free trial on any plan. No credit card required. Full access to find and message creators included.",
    },
    {
        q: "How are invites counted?",
        a: "Only successfully sent emails or DMs count toward your quota. Bounced messages or failed DMs don't deduct credits.",
    },
    {
        q: "Can I manage multiple brands?",
        a: "Yes! Our Professional and Enterprise plans allow for multiple workspaces to keep brand assets and creators separate.",
    },
    {
        q: "Is my data secure?",
        a: "Enterprise-grade security with SOC 2 Type II compliance. We adhere to all platform terms of service for Levanta and social networks.",
    },
    {
        q: "Do you guarantee replies?",
        a: "While we can't guarantee a creator will reply, our deep content analysis ensures you only pitch relevant creators, significantly boosting reply rates.",
    },
    {
        q: "What integrations are supported?",
        a: "We integrate deeply with Levanta, Shopify, Gmail, Outlook, and major CRMs like HubSpot. Enterprise plans get custom API access.",
    },
];

const trustLogos = [
    "Levanta",
    "Shopify",
    "Revolve",
    "Skims",
    "Gymshark",
];

export default function PricingPage() {
    const [isYearly, setIsYearly] = useState(true);
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    return (
        <div className="min-h-screen bg-background selection:bg-primary/10">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
                <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 bg-primary/5 rounded-lg flex items-center justify-center border border-primary/10 shadow-lg shadow-primary/5 group-hover:scale-110 transition-transform p-1">
                            <Logo className="w-full h-full" />
                        </div>
                        <span className="font-bold text-base tracking-tight text-foreground">
                            CreatorPulse AI
                        </span>
                    </Link>
                    <div className="flex items-center gap-4">
                        <Link
                            href="/login"
                            className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                        >
                            Sign in
                        </Link>
                        <Link href="/signup">
                            <Button
                                size="sm"
                                className="h-8 px-4 bg-primary hover:bg-primary/90 text-[10px] font-black uppercase tracking-widest text-primary-foreground shadow-lg shadow-primary/20"
                            >
                                Get Started
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            <div className="pt-20 pb-16">
                {/* Header */}
                <div className="max-w-6xl mx-auto px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-center mb-10"
                    >
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
                            <Sparkles className="w-3 h-3 text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-wider text-primary">
                                Simple Pricing
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-foreground mb-3">
                            Scale your influencer program,{" "}
                            <span className="text-primary">
                                not your headcount
                            </span>
                        </h1>
                        <p className="text-sm text-muted-foreground max-w-xl mx-auto mb-6">
                            Start free, upgrade when ready. All plans include a 14-day trial.
                        </p>

                        {/* Billing Toggle */}
                        <div className="inline-flex items-center gap-2 p-1 rounded-full bg-muted border border-border scale-90">
                            <button
                                onClick={() => setIsYearly(false)}
                                className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${!isYearly
                                    ? "bg-background text-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setIsYearly(true)}
                                className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${isYearly
                                    ? "bg-background text-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Yearly
                                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[8px] font-black">
                                    -20%
                                </span>
                            </button>
                        </div>
                    </motion.div>

                    {/* Pricing Cards */}
                    <div className="grid lg:grid-cols-3 gap-4 max-w-5xl mx-auto mb-16">
                        {plans.map((plan, index) => (
                            <motion.div
                                key={plan.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className={`relative flex flex-col rounded-[24px] border transition-all ${plan.popular
                                    ? "bg-primary border-primary shadow-2xl shadow-primary/20 lg:scale-[1.02] z-10"
                                    : "bg-card border-border hover:border-primary/20 hover:shadow-xl"
                                    }`}
                            >
                                {/* Popular Badge */}
                                {plan.popular && (
                                    <div className="absolute -top-2.5 left-10">
                                        <div className="px-3 py-1 rounded-full bg-accent text-accent-foreground text-[8px] font-black uppercase tracking-widest shadow-lg">
                                            Recommended
                                        </div>
                                    </div>
                                )}

                                <div className="p-6 md:p-8">
                                    {/* Header */}
                                    <div className="flex items-start justify-between mb-6">
                                        <div>
                                            <h3 className={`text-base font-black uppercase tracking-widest mb-0.5 ${plan.popular ? "text-primary-foreground" : "text-foreground"}`}>
                                                {plan.name}
                                            </h3>
                                            <p className={`text-[9.5px] font-bold ${plan.popular ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                                                {plan.tagline}
                                            </p>
                                        </div>
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${plan.popular ? "bg-primary-foreground/10" : plan.iconBg}`}>
                                            <plan.icon className={`w-5 h-5 ${plan.popular ? "text-primary-foreground" : plan.iconColor}`} />
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <div className="mb-6">
                                        <PriceDisplay value={isYearly ? plan.yearlyPrice : plan.monthlyPrice} popular={plan.popular} />
                                        {isYearly && (
                                            <p className={`text-[9px] font-bold mt-1.5 ${plan.popular ? "text-primary-foreground/40" : "text-muted-foreground/50"}`}>
                                                Billed annually (${(isYearly ? plan.yearlyPrice : plan.monthlyPrice) * 12}/yr)
                                            </p>
                                        )}
                                    </div>

                                    {/* CTA */}
                                    <Link href={`/signup?plan=${plan.id}&billing=${isYearly ? 'yearly' : 'monthly'}`} className="w-full">
                                        <Button
                                            className={`w-full h-12 mb-6 font-black text-[10px] uppercase tracking-widest transition-all active:scale-[0.98] ${plan.popular
                                                ? "bg-accent hover:bg-accent/90 text-accent-foreground shadow-xl shadow-accent/20"
                                                : "bg-muted hover:bg-muted/80 text-foreground border border-border/50"
                                                }`}
                                        >
                                            {plan.cta}
                                            <ArrowRight className="w-3.5 h-3.5 ml-2" />
                                        </Button>
                                    </Link>

                                    {/* Description */}
                                    <p className={`text-[10px] mb-6 font-semibold leading-relaxed ${plan.popular ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                                        {plan.description}
                                    </p>

                                    {/* Divider */}
                                    <div className={`h-px mb-6 ${plan.popular ? "bg-primary-foreground/10" : "bg-border/60"}`} />

                                    {/* Features */}
                                    <div className="space-y-2.5">
                                        {plan.features.map((feature, i) => (
                                            <div key={i} className="flex items-start gap-2.5">
                                                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${plan.popular ? "bg-primary-foreground/20" : "bg-primary/10"}`}>
                                                    <Check className={`w-2 h-2 ${plan.popular ? "text-primary-foreground" : "text-primary"}`} />
                                                </div>
                                                <span className={`text-[10.5px] font-bold leading-snug ${plan.popular
                                                    ? feature.highlight ? "text-primary-foreground" : "text-primary-foreground/60"
                                                    : feature.highlight ? "text-foreground" : "text-muted-foreground"
                                                    }`}>
                                                    {feature.text}
                                                </span>
                                            </div>
                                        ))}

                                        {/* Limitations */}
                                        {plan.limitations.length > 0 && (
                                            <div className="pt-1.5 space-y-2.5">
                                                {plan.limitations.map((limitation, i) => (
                                                    <div key={i} className="flex items-start gap-2.5 opacity-40">
                                                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${plan.popular ? "bg-primary-foreground/10" : "bg-muted"}`}>
                                                            <X className={`w-2 h-2 ${plan.popular ? "text-primary-foreground" : "text-muted-foreground"}`} />
                                                        </div>
                                                        <span className={`text-[10.5px] font-bold leading-snug ${plan.popular ? "text-primary-foreground" : "text-foreground"}`}>
                                                            {limitation}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Trust Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-20"
                    >
                        <p className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground/60 mb-8">
                            Trusted by 2,500+ brands and agencies
                        </p>
                        <div className="flex items-center justify-center gap-8 md:gap-16 grayscale opacity-30">
                            {trustLogos.map((logo, i) => (
                                <div key={i} className="text-xl md:text-2xl font-black tracking-tighter text-foreground">
                                    {logo}
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Feature Comparison Quick Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20"
                    >
                        {[
                            { icon: Mail, value: "10M+", label: "Invites sent monthly" },
                            { icon: Users, value: "2,500+", label: "Active brands" },
                            { icon: BarChart3, value: "45%", label: "Avg. reply rate" },
                            { icon: ShieldCheck, value: "99.9%", label: "Uptime SLA" },
                        ].map((stat, i) => (
                            <div
                                key={i}
                                className="p-6 md:p-8 rounded-[32px] bg-card border border-border hover:border-primary/20 transition-all text-center"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center mx-auto mb-4">
                                    <stat.icon className="w-6 h-6 text-primary" />
                                </div>
                                <p className="text-3xl md:text-4xl font-black tracking-tight text-foreground mb-1">
                                    {stat.value}
                                </p>
                                <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
                            </div>
                        ))}
                    </motion.div>

                    {/* FAQ Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="max-w-3xl mx-auto mb-20"
                    >
                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-black tracking-tight text-foreground mb-4">
                                Frequently asked questions
                            </h2>
                            <p className="text-sm font-medium text-muted-foreground">
                                Everything you need to know about pricing and plans
                            </p>
                        </div>

                        <div className="space-y-4">
                            {faqs.map((faq, i) => (
                                <div
                                    key={i}
                                    className="rounded-[24px] border border-border bg-card overflow-hidden transition-all hover:border-primary/20"
                                >
                                    <button
                                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                        className="w-full flex items-center justify-between p-6 text-left"
                                    >
                                        <span className="text-sm font-black uppercase tracking-wider text-foreground">
                                            {faq.q}
                                        </span>
                                        <ChevronDown
                                            className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ${openFaq === i ? "rotate-180" : ""
                                                }`}
                                        />
                                    </button>
                                    <AnimatePresence>
                                        {openFaq === i && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                            >
                                                <div className="px-6 pb-6 text-sm font-medium text-muted-foreground leading-relaxed">
                                                    {faq.a}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* CTA Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="relative overflow-hidden rounded-[48px] bg-primary p-10 md:p-16 lg:p-20"
                    >
                        {/* Background Effects */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2" />

                        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                            <div className="text-center lg:text-left">
                                <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-primary-foreground mb-6 leading-tight">
                                    Need a custom solution?
                                </h2>
                                <p className="text-primary-foreground/70 max-w-lg text-sm md:text-base font-medium leading-relaxed">
                                    For enterprise teams requiring custom API access, dedicated recruiting specialists,
                                    or white-label options.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button
                                    size="lg"
                                    className="h-16 px-10 bg-accent hover:bg-accent/90 text-accent-foreground font-black uppercase tracking-widest text-xs rounded-2xl shadow-2xl shadow-accent/20"
                                >
                                    <Headphones className="w-4 h-4 mr-2" />
                                    Talk to Sales
                                </Button>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="h-16 px-10 bg-transparent border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 font-black uppercase tracking-widest text-xs rounded-2xl"
                                >
                                    View Documentation
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-border py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-primary/5 rounded-lg flex items-center justify-center border border-primary/10 p-1">
                            <Logo className="w-full h-full" />
                        </div>
                        <span className="font-bold text-sm tracking-tight text-foreground">CreatorPulse AI</span>
                    </div>
                    <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-[2px] text-muted-foreground">
                        <Link href="/privacy" className="hover:text-primary transition-colors">
                            Privacy
                        </Link>
                        <Link href="/terms" className="hover:text-primary transition-colors">
                            Terms
                        </Link>
                        <Link href="/security" className="hover:text-primary transition-colors">
                            Security
                        </Link>
                    </div>
                    <p className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">© {new Date().getFullYear()} CreatorPulse AI All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}