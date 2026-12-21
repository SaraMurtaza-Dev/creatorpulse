"use client";

import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
    Plus,
    Mail,
    Search,
    Database,
    CalendarDays,
    Check,
    ChevronRight,
    ArrowLeft,
    Shield,
    Globe,
    Zap,
    Server,
    Link2,
    Activity,
    SearchCode,
    Network
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface AddProviderDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const LevantaIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 23 33" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path d="M22.1181 7.78601V16.1227H15.4492V7.82816L22.1181 7.78601Z" fill="currentColor" />
        <path d="M22.1162 16.1227V19.8064C22.1162 22.2734 20.7089 24.5466 18.4261 25.7632L6.67188 32.0291V24.201L22.1162 16.1227V16.1227Z" fill="currentColor" />
        <path d="M0 16.4346H6.67191V24.215L0 24.3049V16.4346Z" fill="currentColor" />
        <path d="M15.4473 0.00561655V7.82814L0 16.4346V12.2227C0 9.75568 1.41027 7.48254 3.69002 6.26308L15.4473 0V0.00561655Z" fill="currentColor" />
    </svg>
);

const categories = [
    { id: "email", name: "Email", icon: Mail, description: "Send and receive outreach emails", color: "blue" },
    { id: "discovery", name: "Discovery", icon: Search, description: "Find and analyze influencers", color: "emerald" },
    { id: "crm", name: "CRM", icon: Database, description: "Sync contacts and deals", color: "violet" },
    { id: "calendar", name: "Calendar", icon: CalendarDays, description: "Schedule and track meetings", color: "amber" },
];

const providers: Record<string, any[]> = {
    email: [
        { id: "gmail", name: "Gmail / Google Workspace", icon: Mail, description: "Secure OAuth2 connection" },
        { id: "outlook", name: "Microsoft Outlook", icon: Mail, description: "Connect via Microsoft 365" },
        { id: "smtp", name: "Custom SMTP", icon: Server, description: "Self-hosted email servers" },
    ],
    discovery: [
        { id: "modash", name: "Modash", icon: SearchCode, description: "Influencer data & metrics" },
        { id: "hypeauditor", name: "HypeAuditor", icon: Globe, description: "Audience quality checks" },
        { id: "tiktok", name: "TikTok Marketplace", icon: Activity, description: "Official TikTok data" },
        { id: "levanta", name: "Levanta", icon: LevantaIcon, description: "Amazon Associates platform" },
    ],
    crm: [
        { id: "hubspot", name: "HubSpot", icon: Link2, description: "Sync CRM records bi-directionally" },
        { id: "salesforce", name: "Salesforce", icon: Database, description: "Enterprise sales pipeline sync" },
    ],
    calendar: [
        { id: "google-cal", name: "Google Calendar", icon: CalendarDays, description: "Book meetings automatically" },
        { id: "outlook-cal", name: "Outlook Calendar", icon: CalendarDays, description: "Microsoft 365 scheduling" },
    ]
};

export function AddProviderDialog({ open, onOpenChange }: AddProviderDialogProps) {
    const [step, setStep] = useState<"category" | "provider">("category");
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const handleCategorySelect = (categoryId: string) => {
        setSelectedCategory(categoryId);
        setStep("provider");
    };

    const handleBack = () => {
        setStep("category");
        setSelectedCategory(null);
    };

    const handleClose = () => {
        onOpenChange(false);
        setTimeout(() => {
            setStep("category");
            setSelectedCategory(null);
        }, 300);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-border/50 bg-background/95 backdrop-blur-2xl shadow-2xl rounded-[2.5rem] gap-0">
                <AnimatePresence mode="wait">
                    {step === "category" ? (
                        <motion.div
                            key="category"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="p-8"
                        >
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                                        <Plus className="w-5 h-5 text-primary" />
                                    </div>
                                    Integrate New Tool
                                </DialogTitle>
                                <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 pt-2">
                                    Expand your influencer marketing stack
                                </DialogDescription>
                            </DialogHeader>

                            <div className="grid grid-cols-1 gap-3 mt-8">
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        onClick={() => handleCategorySelect(cat.id)}
                                        className="flex items-center justify-between p-4 rounded-3xl border border-border/40 bg-background/50 hover:bg-muted/50 transition-all group hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={cn(
                                                "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110",
                                                cat.color === "blue" && "bg-blue-500/10 text-blue-500 shadow-blue-500/10",
                                                cat.color === "emerald" && "bg-emerald-500/10 text-emerald-500 shadow-emerald-500/10",
                                                cat.color === "violet" && "bg-violet-500/10 text-violet-500 shadow-violet-500/10",
                                                cat.color === "amber" && "bg-amber-500/10 text-amber-500 shadow-amber-500/10"
                                            )}>
                                                <cat.icon className="w-6 h-6" />
                                            </div>
                                            <div className="text-left">
                                                <p className="font-black text-sm">{cat.name}</p>
                                                <p className="text-[10px] text-muted-foreground font-medium">{cat.description}</p>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                                    </button>
                                ))}
                            </div>

                            <div className="mt-8 pt-6 border-t border-border/10 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                                    <Shield className="w-4 h-4 text-green-500" />
                                </div>
                                <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-tight">
                                    Secure bank-level encryption for all data connections.
                                </p>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="provider"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="p-8"
                        >
                            <DialogHeader>
                                <div className="flex items-center gap-2 mb-4">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={handleBack}
                                        className="w-8 h-8 rounded-full hover:bg-muted/80"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                    </Button>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Back to Categories</span>
                                </div>
                                <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                                        {categories.find(c => c.id === selectedCategory)?.icon &&
                                            React.createElement(categories.find(c => c.id === selectedCategory)!.icon, { className: "w-5 h-5 text-primary" })
                                        }
                                    </div>
                                    Choose {categories.find(c => c.id === selectedCategory)?.name} Provider
                                </DialogTitle>
                            </DialogHeader>

                            <div className="grid grid-cols-1 gap-3 mt-8">
                                {selectedCategory && providers[selectedCategory].map((provider) => (
                                    <button
                                        key={provider.id}
                                        className="flex items-center justify-between p-4 rounded-3xl border border-border/40 bg-background/50 hover:bg-muted/80 transition-all group hover:border-primary/50 text-left"
                                        onClick={() => {
                                            // Handle provider connection
                                            handleClose();
                                        }}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center shadow-inner group-hover:bg-primary/5 group-hover:scale-105 transition-all">
                                                <provider.icon className="w-6 h-6 text-foreground/80 group-hover:text-primary" />
                                            </div>
                                            <div className="space-y-0.5">
                                                <p className="font-black text-sm">{provider.name}</p>
                                                <p className="text-[10px] text-muted-foreground font-medium">{provider.description}</p>
                                            </div>
                                        </div>
                                        <div className="w-8 h-8 rounded-full bg-primary/0 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                            <Zap className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <div className="mt-8 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                                <div className="flex items-center gap-2 mb-1">
                                    <Network className="w-3.5 h-3.5 text-primary" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Pro Tip</span>
                                </div>
                                <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">
                                    Connecting {categories.find(c => c.id === selectedCategory)?.name} tool enables real-time data sync and AI-powered workflow automation.
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </DialogContent>
        </Dialog>
    );
}
