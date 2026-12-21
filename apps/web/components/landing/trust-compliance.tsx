"use client";

import { motion } from "framer-motion";
import { Section, SectionHeader } from "./section-wrapper";
import {
    ShieldCheck,
    MailCheck,
    Lock,
    Eye,
    Server,
    Globe,
    FileCheck,
    AlertCircle,
    CheckCircle2,
    Wifi
} from "lucide-react";

const complianceFeatures = [
    {
        icon: MailCheck,
        title: "Verified Contact Data",
        description: "Real-time SMTP validation before every invite send.",
        stat: "0.2%",
        statLabel: "Bounce Rate",
        color: "primary",
        status: "Active",
        details: ["SMTP Handshake", "Catch-all Check", "Syntax Validation"]
    },
    {
        icon: ShieldCheck,
        title: "Sender Reputation",
        description: "Automated warm-up and volume throttling.",
        stat: "99/100",
        statLabel: "Domain Health",
        color: "accent",
        status: "Protected",
        details: ["DKIM/SPF/DMARC", "Volume Ramping", "Blacklist Monitor"]
    },
    {
        icon: Lock,
        title: "GDPR & CCPA",
        description: "Full compliance with global privacy standards.",
        stat: "100%",
        statLabel: "Compliant",
        color: "primary",
        status: "Certified",
        details: ["Data Encryption", "Opt-out Mgmt", "Right to be Forgotten"]
    },
    {
        icon: Eye,
        title: "Human Oversight",
        description: "Optional approval loops for high-value creators.",
        stat: "0",
        statLabel: "Risk Level",
        color: "accent",
        status: "Enabled",
        details: ["Manual Approval", "Sentiment Check", "Safety Filters"]
    },
];

export function TrustCompliance() {
    return (
        <Section id="compliance" className="bg-muted/30 relative overflow-hidden">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDIwIEwgMjAgMjAgMjAgMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDAsMCwwLDAuMDgpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] dark:bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDIwIEwgMjAgMjAgMjAgMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDgpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50" />
            <SectionHeader
                title="Built for Deliverability & Compliance"
                description="Recruiting only works if emails land in inboxes. We ensure your domain stays safe and compliant."
                className="relative z-10"
            />

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10 mt-8">
                {complianceFeatures.map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="group"
                    >
                        <div className="h-full bg-card rounded-xl border border-border p-5 hover:border-primary/30 hover:shadow-xl transition-all duration-500 flex flex-col group/card">
                            {/* Header Status Bar */}
                            <div className="flex items-center justify-between mb-5 pb-3 border-b border-border">
                                <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md ${item.color === 'primary' ? 'bg-primary/10 border-primary/20' : 'bg-accent border-accent-foreground/20'
                                    } border`}>
                                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${item.color === 'primary' ? 'bg-primary' : 'bg-accent-foreground'
                                        }`} />
                                    <span className={`text-[9px] font-black uppercase tracking-widest ${item.color === 'primary' ? 'text-primary' : 'text-accent-foreground'
                                        }`}>
                                        {item.status}
                                    </span>
                                </div>
                                <item.icon className="w-4 h-4 text-muted-foreground opacity-40 group-hover/card:opacity-100 transition-opacity" />
                            </div>

                            {/* Main Stat */}
                            <div className="flex items-baseline gap-2 mb-4">
                                <span className={`text-4xl font-black tracking-tighter ${item.color === 'primary' ? 'text-primary' : 'text-accent-foreground'}`}>{item.stat}</span>
                                <span className="text-[10px] text-muted-foreground font-black uppercase tracking-tight opacity-50">{item.statLabel}</span>
                            </div>

                            {/* Title & Description */}
                            <h3 className="text-sm font-bold text-foreground mb-2 group-hover/card:text-primary transition-colors duration-300">{item.title}</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed mb-6 flex-grow">
                                {item.description}
                            </p>

                            {/* Technical Details */}
                            <div className="space-y-2 pt-4 border-t border-border">
                                {item.details.map((detail, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        <CheckCircle2 className={`w-3 h-3 ${item.color === 'primary' ? 'text-primary' : 'text-accent-foreground'} opacity-70`} />
                                        <span className="text-[10px] text-muted-foreground font-medium">
                                            {detail}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Server Status Footer */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-12 flex flex-wrap items-center justify-center gap-8 text-[10px] text-muted-foreground border-t border-border pt-8"
            >
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                    <span className="font-bold uppercase tracking-wider">Systems Operational</span>
                </div>
                <div className="flex items-center gap-2 group/footer cursor-default">
                    <Globe className="w-3.5 h-3.5 text-primary group-hover/footer:rotate-12 transition-transform" />
                    <span className="font-bold uppercase tracking-wider">SOC2 Type II</span>
                </div>
                <div className="flex items-center gap-2 group/footer cursor-default">
                    <ShieldCheck className="w-3.5 h-3.5 text-accent-foreground group-hover/footer:scale-110 transition-transform" />
                    <span className="font-bold uppercase tracking-wider">ISO 27001</span>
                </div>
                <div className="flex items-center gap-2">
                    <FileCheck className="w-3.5 h-3.5 text-muted-foreground/50" />
                    <span className="font-bold uppercase tracking-wider">FTC Compliant</span>
                </div>
            </motion.div>
        </Section>
    );
}