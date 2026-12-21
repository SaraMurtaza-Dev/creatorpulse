"use client";

import {
    Dialog,
    DialogContent,
    DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Sparkles,
    Mail,
    ChevronUp,
    ChevronDown,
    X,
    Info,
    Type,
    Link as LinkIcon,
    Code,
    Globe,
    Clock
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { cn } from "@/lib/utils";
import { createSequence, generateSequence, fetchUser } from "@/lib/api";
import { useEffect } from "react";

interface AiSequenceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onGenerate: () => void;
    initialInfluencer?: {
        name: string;
        email: string;
        platform: string;
        category: string;
    };
}

type Step = "input" | "review";

export function AiSequenceDialog({ open, onOpenChange, onGenerate, initialInfluencer }: AiSequenceDialogProps) {
    const [step, setStep] = useState<Step>("input");
    const [showAdditional, setShowAdditional] = useState(false);
    const [expandedStep, setExpandedStep] = useState<number | null>(1);
    const [isLoading, setIsLoading] = useState(false);

    // Form states
    const [companyName, setCompanyName] = useState("");
    const [painPoints, setPainPoints] = useState("");
    const [valueProp, setValueProp] = useState("");
    const [cta, setCta] = useState("");
    const [brandStory, setBrandStory] = useState("");
    const [timezone, setTimezone] = useState("Pacific Time");

    const timezoneData: Record<string, string> = {
        "Pacific Time": "America/Los_Angeles",
        "Mountain Time": "America/Denver",
        "Central Time": "America/Chicago",
        "Eastern Time": "America/New_York",
        "UTC": "UTC",
        "London": "Europe/London",
        "Paris/Berlin": "Europe/Paris",
        "Dubai": "Asia/Dubai",
        "Mumbai": "Asia/Kolkata",
        "Pakistan": "Asia/Karachi",
        "Tokyo": "Asia/Tokyo",
        "Sydney": "Australia/Sydney"
    };

    const formatInTimeZone = (tzName: string) => {
        try {
            return new Intl.DateTimeFormat('en-US', {
                timeStyle: 'short',
                timeZone: timezoneData[tzName] || 'UTC',
            }).format(new Date());
        } catch (e) {
            return "12:00 PM";
        }
    };

    const getTimezoneOffset = (tzName: string) => {
        try {
            const date = new Date();
            const format = new Intl.DateTimeFormat('en-US', {
                timeZoneName: 'shortOffset',
                timeZone: timezoneData[tzName] || 'UTC'
            }).formatToParts(date);
            return format.find(p => p.type === 'timeZoneName')?.value || "GMT";
        } catch (e) {
            return "GMT";
        }
    };

    useEffect(() => {
        if (open && step === "input") {
            const loadBrandData = async () => {
                try {
                    const user = await fetchUser();
                    if (user && user.brand) {
                        const brand = user.brand;
                        if (!companyName) setCompanyName(brand.name || "");

                        if (!painPoints) {
                            let highlights = "";
                            if (brand.products && brand.products.length > 0) {
                                highlights += brand.products.join(", ");
                            }
                            if (brand.industry) {
                                highlights += ` in the ${brand.industry} industry`;
                            }
                            setPainPoints(highlights || "");
                        }

                        if (!valueProp) {
                            let offer = "";
                            if (brand.tier) offer += `Tier: ${brand.tier}. `;
                            if (brand.budget) offer += `Budget: ${brand.budget}. `;
                            if (brand.services && brand.services.length > 0) {
                                offer += `Goals: ${brand.services.join(", ")}.`;
                            }
                            setValueProp(offer || "");
                        }

                        if (!brandStory && brand.summary) {
                            setBrandStory(brand.summary);
                            setShowAdditional(true);
                        }
                    }
                } catch (err) {
                    console.error("Failed to load brand data", err);
                }
            };
            loadBrandData();
        }
    }, [open]);

    // Result state
    const [generatedEmails, setGeneratedEmails] = useState<Record<number, { subject: string; body: string }>>({});

    const handleGenerateClick = async () => {
        setIsLoading(true);
        try {
            const data = await generateSequence({
                influencer: {
                    name: initialInfluencer?.name || "[First Name]",
                    email: initialInfluencer?.email || "influencer@example.com",
                    platform: initialInfluencer?.platform || "Instagram",
                    category: initialInfluencer?.category || "Lifestyle"
                },
                product_line: companyName,
                additional_notes: `Product Highlights: ${painPoints}. Incentive: ${valueProp}. CTA: ${cta}. Brand Story: ${brandStory}`
            });

            if (data.email_drafts && Array.isArray(data.email_drafts)) {
                // Map the array of drafts to steps 1, 2, 3
                const emails: Record<number, { subject: string; body: string }> = {};
                data.email_drafts.forEach((draft: any, index: number) => {
                    if (index < 3) {
                        emails[index + 1] = {
                            subject: draft.subject || "",
                            body: draft.body || ""
                        };
                    }
                });
                setGeneratedEmails(emails);
            } else if (data.email_draft) {
                // Fallback for single draft
                setGeneratedEmails({
                    1: { subject: data.email_draft.subject || "", body: data.email_draft.body || "" }
                });
            } else {
                setGeneratedEmails({
                    1: { subject: "", body: data.agent_response || "" }
                });
            }

            setStep("review");
        } catch (error) {
            console.error("Error generating sequence:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveSequence = async () => {
        setIsLoading(true);
        try {
            const steps = [
                {
                    id: 1,
                    day: 1,
                    type: "automatic_email",
                    title: "Outreach",
                    delay: 0,
                    delayUnit: "minutes",
                    ...generatedEmails[1]
                },
                {
                    id: 2,
                    day: 4,
                    type: "automatic_email",
                    title: "Follow-up",
                    delay: 3,
                    delayUnit: "days",
                    ...generatedEmails[2]
                },
                {
                    id: 3,
                    day: 7,
                    type: "automatic_email",
                    title: "Last pitch",
                    delay: 3,
                    delayUnit: "days",
                    ...generatedEmails[3]
                }
            ];

            await createSequence({
                name: companyName ? `${companyName} Outbound Sequence` : "New AI Campaign",
                status: "Draft",
                is_ai_generated: true,
                steps: steps,
                timezone: timezoneData[timezone] || "UTC", // Send IANA timezone string
                send_start_time: "09:00",
                send_end_time: "17:00",
                send_days: [0, 1, 2, 3, 4], // Default to Mon-Fri
                use_contacts_time_zone: true,
                skip_holidays: true
            });

            onGenerate();
            setStep("input"); // Reset for next time
        } catch (error) {
            console.error("Error saving sequence:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={cn(
                "w-full p-0 overflow-hidden bg-white border-none shadow-[0_0_50px_-12px_rgba(0,0,0,0.3)] flex flex-row transition-all duration-500",
                step === "review" ? "sm:max-w-[1000px] h-[85vh] sm:h-[650px] max-h-[750px]" : "sm:max-w-[800px] h-[480px]"
            )}>
                <VisuallyHidden.Root>
                    <DialogTitle>AI Campaign Generator</DialogTitle>
                </VisuallyHidden.Root>

                {/* Left Panel */}
                <div className={cn(
                    "w-[260px] border-r border-border/40 p-8 flex flex-col relative shrink-0 transition-colors duration-300",
                    step === "input" ? "bg-muted/30" : "bg-white"
                )}>
                    {step === "input" ? (
                        <>
                            <div className="text-primary font-bold text-xs flex items-center gap-2 mb-6 uppercase tracking-wider">
                                <Sparkles className="w-4 h-4" /> AI-powered
                            </div>
                            <h2 className="text-2xl font-bold text-foreground mb-6 leading-tight">
                                Let AI assist with your campaigns
                            </h2>
                            <p className="text-muted-foreground text-sm leading-relaxed mb-auto">
                                Use our AI agent to generate a complete campaign with sequential contact points to engage creators at scale.
                            </p>
                            <div className="relative mt-10 flex justify-center">
                                <div className="w-48 h-48 bg-primary/20 rounded-full blur-3xl absolute top-10" />
                                <div className="relative z-10 w-24 h-24">
                                    <div className="absolute inset-0 bg-primary/40 rounded-xl transform rotate-3" />
                                    <div className="absolute inset-0 bg-primary/80 rounded-xl flex items-center justify-center text-primary-foreground shadow-xl -rotate-3 border border-primary/20">
                                        <Mail className="w-12 h-12" />
                                    </div>
                                    <div className="absolute -top-4 -right-4 text-primary animate-bounce delay-700">
                                        <Sparkles className="w-6 h-6 fill-current" />
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-left-4 duration-500 h-full flex flex-col justify-start pt-6">
                            <h2 className="text-3xl font-black text-foreground mb-6 leading-[1.1] tracking-tight">
                                Finalize your content
                            </h2>
                            <p className="text-muted-foreground text-[13px] leading-relaxed font-medium opacity-80 max-w-[220px]">
                                Review and edit your emails, then save your campaign.
                            </p>
                        </div>
                    )}
                </div>

                {/* Right Panel */}
                <div className="flex-1 flex flex-col bg-[#FDFDFD] h-full relative overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-6 pb-28">
                        {step === "input" ? (
                            <div className="p-2">
                                <h3 className="text-base font-bold text-foreground mb-2">Campaign Details</h3>
                                <div className="space-y-2.5">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-foreground flex gap-0.5">Brand or product name <span className="text-red-500">*</span></label>
                                        <Input
                                            placeholder="E.g. CreatorPulse AI"
                                            className="bg-background border-border h-7 text-xs"
                                            value={companyName}
                                            onChange={(e) => setCompanyName(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-foreground flex gap-0.5">Product Highlights & Audience Fit <span className="text-red-500">*</span></label>
                                        <Textarea
                                            placeholder="E.g. Sustainable, high-performance activewear perfect for fitness enthusiasts..."
                                            className="bg-background border-border min-h-[45px] resize-none text-xs"
                                            value={painPoints}
                                            onChange={(e) => setPainPoints(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-foreground flex gap-0.5">Influencer Offer / Incentive <span className="text-red-500">*</span></label>
                                        <Textarea
                                            placeholder="E.g. Free monthly products + 20% affiliate commission..."
                                            className="bg-background border-border min-h-[45px] resize-none text-xs"
                                            value={valueProp}
                                            onChange={(e) => setValueProp(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-foreground flex gap-0.5">Call to Action <span className="text-red-500">*</span></label>
                                        <Textarea
                                            placeholder="E.g. Reply with media kit and rates"
                                            className="bg-background border-border min-h-[45px] resize-none text-xs"
                                            value={cta}
                                            onChange={(e) => setCta(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[10px] font-bold text-foreground flex gap-0.5">Time Zone</label>
                                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/5 border border-primary/10">
                                                <Clock className="w-2.5 h-2.5 text-primary animate-pulse" />
                                                <span className="text-[9px] font-bold text-primary uppercase tracking-tight">{formatInTimeZone(timezone)} Now</span>
                                            </div>
                                        </div>
                                        <Select value={timezone} onValueChange={setTimezone}>
                                            <SelectTrigger className="h-8 border-border/40 focus:ring-primary/20 rounded-xl bg-background/50 text-[11px] font-medium">
                                                <div className="flex items-center gap-2">
                                                    <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                                                    <SelectValue placeholder="Select Time Zone" />
                                                </div>
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl border-border/50 bg-popover/95 backdrop-blur-xl z-[9999]">
                                                {Object.keys(timezoneData).map(tz => (
                                                    <SelectItem key={tz} value={tz}>
                                                        <div className="flex items-center justify-between w-full min-w-[180px]">
                                                            <span className="font-semibold text-[11px]">{tz}</span>
                                                            <span className="text-[9px] text-muted-foreground ml-4">{getTimezoneOffset(tz)}</span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <button onClick={() => setShowAdditional(!showAdditional)} className="flex items-center gap-1 text-[10px] font-bold text-primary hover:text-primary/80 transition-colors pt-1">
                                        {showAdditional ? "Hide additional inputs" : "Show additional inputs"}
                                        {showAdditional ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                    </button>
                                    {showAdditional && (
                                        <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
                                            <label className="text-[10px] font-bold text-foreground block">Brand Story / Mission</label>
                                            <Textarea
                                                placeholder="E.g. We enable creators to memorize..."
                                                className="bg-background border-border min-h-[45px] resize-none text-xs"
                                                value={brandStory}
                                                onChange={(e) => setBrandStory(e.target.value)}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // Review View
                            <div className="animate-in fade-in slide-in-from-right-8 duration-500 max-w-[700px] mx-auto w-full">
                                <div className="flex items-center justify-between mb-6 pt-2">
                                    <h3 className="text-xl font-black tracking-tight text-foreground">CreatorPulse AI Campaign 1</h3>
                                    <span className="text-[10px] font-black text-muted-foreground bg-white px-3 py-1.5 rounded-full border border-border/60 shadow-sm uppercase tracking-widest">
                                        3 steps | 7 days in campaign
                                    </span>
                                </div>

                                <div className="space-y-6">
                                    {/* Step 1 */}
                                    {/* Steps Rendering */}
                                    {[
                                        { id: 1, day: 1, type: "Outreach", title: "Automatic email" },
                                        { id: 2, day: 4, type: "Follow-up", title: "Automatic email" },
                                        { id: 3, day: 7, type: "Last pitch", title: "Automatic email" }
                                    ].map((stepItem) => (
                                        <div key={stepItem.id} className="border border-border/60 rounded-[20px] bg-white shadow-sm overflow-hidden transition-all duration-300">
                                            <div
                                                className="p-4 flex items-center gap-4 cursor-pointer hover:bg-muted/10 transition-colors"
                                                onClick={() => setExpandedStep(expandedStep === stepItem.id ? null : stepItem.id)}
                                            >
                                                <div className="w-9 h-9 rounded-full bg-muted/40 flex items-center justify-center font-black text-xs border border-border/40 shrink-0">{stepItem.id}</div>
                                                <div className="h-9 w-9 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0 border border-blue-500/20">
                                                    <Mail className="w-4 h-4" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-0.5">Day {stepItem.day} • {stepItem.type}</div>
                                                    <div className="font-bold text-sm text-foreground">{stepItem.title}</div>
                                                </div>
                                                {expandedStep === stepItem.id ? <ChevronUp className="w-4 h-4 text-muted-foreground/60" /> : <ChevronDown className="w-4 h-4 text-muted-foreground/60" />}
                                            </div>

                                            {expandedStep === stepItem.id && (
                                                <div className="px-4 pb-4 pt-0 border-t border-border/40 bg-white">
                                                    <div className="mt-4 space-y-4">
                                                        <div className="flex items-center gap-0 border border-border/80 rounded-xl overflow-hidden bg-[#F9FAFB] shadow-sm">
                                                            <div className="px-4 py-2 text-[10px] font-black text-muted-foreground border-r border-border/80 bg-muted/30 min-w-[80px] text-center uppercase tracking-widest">Subject</div>
                                                            <Input
                                                                value={generatedEmails[stepItem.id]?.subject || ""}
                                                                onChange={(e) => setGeneratedEmails(prev => ({
                                                                    ...prev,
                                                                    [stepItem.id]: { ...prev[stepItem.id], subject: e.target.value }
                                                                }))}
                                                                className="border-0 focus-visible:ring-0 rounded-none h-10 py-2 px-4 text-xs font-bold bg-transparent text-foreground flex-1"
                                                                placeholder="Subject line..."
                                                            />
                                                        </div>
                                                        <div className="border border-border/80 rounded-2xl bg-white flex flex-col min-h-[250px] shadow-sm focus-within:ring-2 focus-within:ring-primary/10 transition-all">
                                                            <div className="flex-1 p-6">
                                                                <textarea
                                                                    className="w-full h-[280px] resize-none bg-transparent outline-none text-xs leading-[1.8] text-foreground p-0 font-medium"
                                                                    value={generatedEmails[stepItem.id]?.body || ""}
                                                                    onChange={(e) => setGeneratedEmails(prev => ({
                                                                        ...prev,
                                                                        [stepItem.id]: { ...prev[stepItem.id], body: e.target.value }
                                                                    }))}
                                                                    placeholder="Generating content..."
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer - Professional Sticky Footer */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-white/95 backdrop-blur-md border-t border-border/40 flex justify-end items-center gap-4 z-30 shrink-0">
                        {step === "input" ? (
                            <>
                                <Button variant="outline" onClick={() => onOpenChange(false)} className="h-10 px-6 rounded-xl text-xs font-black border-2 border-border/60 hover:bg-muted transition-all">
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleGenerateClick}
                                    disabled={isLoading || !companyName || !painPoints}
                                    className="bg-primary hover:bg-primary/90 text-primary-foreground h-10 px-8 rounded-xl text-xs font-black shadow-lg shadow-primary/20 transition-all border-none disabled:opacity-50"
                                >
                                    {isLoading ? (
                                        <div className="flex items-center gap-2">
                                            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Thinking...
                                        </div>
                                    ) : (
                                        <>
                                            <Sparkles className="w-3.5 h-3.5 mr-2" />
                                            Generate
                                        </>
                                    )}
                                </Button>
                            </>
                        ) : (
                            <div className="flex items-center justify-between w-full max-w-[700px] mx-auto">
                                <Button
                                    variant="outline"
                                    onClick={() => setStep("input")}
                                    className="h-10 px-6 rounded-xl text-xs font-black border border-border/60 hover:bg-muted transition-all bg-white"
                                >
                                    Edit info
                                </Button>
                                <Button
                                    onClick={handleSaveSequence}
                                    className="bg-[#427A5B] hover:bg-[#345D4D] text-white h-10 px-8 rounded-xl text-xs font-black shadow-xl shadow-emerald-900/10 transition-all hover:scale-[1.02] active:scale-95 border-none"
                                >
                                    Save campaign
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
