"use client";

import { useState } from "react";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Mail,
    Sparkles,
    MessageSquare,
    Lightbulb,
    ChevronRight,
    Monitor,
    Smartphone,
    Info,
    Type,
    Link as LinkIcon,
    Image as ImageIcon,
    Paperclip,
    Smile,
    X,
    Bot,
    MoreHorizontal,
    Wand2,
    Settings2,
    SlidersHorizontal,
    Target,
    RotateCw
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

interface AddStepDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

type StepType = "list" | "automatic_email" | "manual_email" | "template_editor" | "browser_action";

export function AddStepDialog({ open, onOpenChange }: AddStepDialogProps) {
    const [view, setView] = useState<StepType>("list");
    const [waitValue, setWaitValue] = useState("3");
    const [isPromptMode, setIsPromptMode] = useState(false);

    // Prompt Mode States
    const [promptText, setPromptText] = useState("");
    const [selectedTone, setSelectedTone] = useState("Playful");
    const [selectedLength, setSelectedLength] = useState("Short");
    const [isGenerating, setIsGenerating] = useState(false);
    const [guardrails, setGuardrails] = useState([
        { label: "No Emojis", active: false },
        { label: "Skip Subject Line", active: true },
        { label: "Add P.S. note", active: true }
    ]);

    const handleToggleGuardrail = (label: string) => {
        setGuardrails(prev => prev.map(g => g.label === label ? { ...g, active: !g.active } : g));
        triggerMockGen();
    };

    const triggerMockGen = () => {
        setIsGenerating(true);
        setTimeout(() => setIsGenerating(false), 800);
    };

    // Email content state
    const [emailSubject, setEmailSubject] = useState("");
    const [emailBody, setEmailBody] = useState("");

    const handleWriteWithAI = async () => {
        setIsGenerating(true);
        try {
            const { generateEmail } = await import("@/lib/api");
            const prompt = emailBody || "Write a professional outreach email for an influencer collaboration";
            const data = await generateEmail(prompt, "");

            if (data.status === "completed" && data.email_draft) {
                if (data.email_draft.subject) {
                    setEmailSubject(data.email_draft.subject);
                }
                if (data.email_draft.body) {
                    setEmailBody(data.email_draft.body);
                }
            }
        } catch (error) {
            console.error("Failed to generate email:", error);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleStepClick = (type: StepType) => {
        setView(type);
    };

    const handleBack = () => {
        if (view === "template_editor" || view === "manual_email" || view === "browser_action") {
            if (view === "manual_email") return setView("list");
            if (view === "browser_action") return setView("list");
            return setView("automatic_email");
        } else {
            setView("list");
        }
    };

    const handleContinue = () => {
        if (view === "automatic_email") {
            setView("template_editor");
        }
    };

    const isEditorView = view === "template_editor" || view === "manual_email" || view === "browser_action";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={cn(
                "p-0 bg-background gap-0 transition-all duration-300 [&>button]:hidden flex flex-col border border-border/50 shadow-xl overflow-hidden",
                isEditorView ? "max-w-[95vw] sm:max-w-[1100px] h-[85vh]" : "sm:max-w-[600px] min-h-[500px]"
            )}>
                {isEditorView ? (
                    <VisuallyHidden.Root>
                        <DialogTitle>Edit Template</DialogTitle>
                    </VisuallyHidden.Root>
                ) : (
                    <DialogHeader className="p-4 border-b border-border/40 flex flex-row items-center justify-between shrink-0">
                        <DialogTitle className="text-base font-bold">Select a sequence step</DialogTitle>
                    </DialogHeader>
                )}

                <div className="flex-1 overflow-y-auto flex flex-col">
                    {view === "list" ? (
                        <div className="flex flex-col h-full bg-[#FDFDFD]">
                            {/* Learning Banner */}
                            <div className="px-6 py-4 bg-primary/5 border-b border-primary/10 flex items-center justify-between group cursor-pointer hover:bg-primary/10 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                        <Lightbulb className="w-4 h-4" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-primary uppercase tracking-widest">Growth Tip</span>
                                        <span className="text-[11px] font-bold text-foreground/80">Learn tips to boost email deliverability in our next webinar</span>
                                    </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-primary/40 group-hover:translate-x-1 transition-transform" />
                            </div>

                            <div className="p-8 space-y-10">
                                <div>
                                    <div className="flex flex-col gap-1 mb-6">
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Core Automation</h3>
                                        <div className="h-0.5 w-6 bg-primary rounded-full" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div
                                            onClick={() => handleStepClick("automatic_email")}
                                            className="group relative p-6 rounded-[28px] border-2 border-border/40 bg-white hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col gap-6"
                                        >
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />
                                            <div className="flex items-start justify-between relative z-10">
                                                <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 border border-primary/10">
                                                    <Mail className="w-6 h-6" />
                                                </div>
                                                <Badge className="bg-primary/10 text-primary border-none font-black text-[9px] uppercase tracking-tighter h-5">AI READY</Badge>
                                            </div>
                                            <div className="space-y-1.5 relative z-10">
                                                <h4 className="font-black text-base text-foreground">Automatic Email</h4>
                                                <p className="text-[11px] font-bold text-muted-foreground leading-relaxed">System sends it automatically based on your schedule.</p>
                                            </div>
                                        </div>

                                        <div
                                            onClick={() => handleStepClick("manual_email")}
                                            className="group relative p-6 rounded-[28px] border-2 border-border/40 bg-white hover:border-blue-500/40 hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col gap-6"
                                        >
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors" />
                                            <div className="flex items-start justify-between relative z-10">
                                                <div className="w-12 h-12 rounded-2xl bg-blue-500/5 flex items-center justify-center text-blue-500 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500 border border-blue-500/10">
                                                    <Type className="w-6 h-6" />
                                                </div>
                                                <Badge variant="outline" className="border-blue-500/20 text-blue-500 font-black text-[9px] uppercase tracking-tighter h-5">DRAFT TASK</Badge>
                                            </div>
                                            <div className="space-y-1.5 relative z-10">
                                                <h4 className="font-black text-base text-foreground">Manual Email</h4>
                                                <p className="text-[11px] font-bold text-muted-foreground leading-relaxed">Task is created for you to review and send at your pace.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex flex-col gap-1 mb-6">
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">AI & Multi-Channel</h3>
                                        <div className="h-0.5 w-6 bg-purple-500 rounded-full" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div
                                            onClick={() => handleStepClick("browser_action")}
                                            className="group relative p-6 rounded-[28px] border-2 border-border/40 bg-white hover:border-purple-500/40 hover:shadow-2xl hover:shadow-purple-500/5 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col gap-6"
                                        >
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-purple-500/10 transition-colors" />
                                            <div className="flex items-start justify-between relative z-10">
                                                <div className="w-12 h-12 rounded-2xl bg-purple-500/5 flex items-center justify-center text-purple-500 group-hover:scale-110 transition-all duration-500 border border-purple-500/10">
                                                    <Bot className="w-6 h-6" />
                                                </div>
                                                <Badge className="bg-purple-500/10 text-purple-500 border-none font-black text-[9px] uppercase tracking-tighter h-5">AGENTIC</Badge>
                                            </div>
                                            <div className="space-y-1.5 relative z-10">
                                                <h4 className="font-black text-base text-foreground">Browser Action</h4>
                                                <p className="text-[11px] font-bold text-muted-foreground leading-relaxed">AI agent performs actions on external websites for you.</p>
                                            </div>
                                        </div>

                                        <div className="group relative p-6 rounded-[28px] border-2 border-border/20 bg-muted/5 opacity-60 grayscale hover:grayscale-0 transition-all duration-500 overflow-hidden flex flex-col gap-6">
                                            <div className="flex items-start justify-between relative z-10">
                                                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground border border-border/40">
                                                    <MessageSquare className="w-6 h-6" />
                                                </div>
                                                <Badge variant="secondary" className="bg-muted text-muted-foreground border-none font-black text-[9px] uppercase tracking-tighter h-5">COMING SOON</Badge>
                                            </div>
                                            <div className="space-y-1.5 relative z-10">
                                                <h4 className="font-black text-base text-foreground">WhatsApp DM</h4>
                                                <p className="text-[11px] font-bold text-muted-foreground leading-relaxed">Automate WhatsApp outreach to prospects directly.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : view === "browser_action" ? (
                        <div className="flex flex-col h-full overflow-hidden animate-in fade-in slide-in-from-right-8 duration-500">
                            {/* Header */}
                            <div className="p-3 border-b border-border/40 flex items-center justify-between bg-background/95 h-[53px] shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                                        <Monitor className="w-4 h-4 text-purple-500" />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-sm">Configure AI Browser Agent</h2>
                                        <p className="text-[10px] text-muted-foreground font-medium">Teaching the agent how to interact with websites</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-purple-500/10 text-purple-500 border-none font-black text-[10px] uppercase h-6">Autonomous Mode</Badge>
                                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onOpenChange(false)}><X className="w-4 h-4" /></Button>
                                </div>
                            </div>

                            <div className="flex-1 flex min-h-0">
                                {/* Left Side: Instruction Builder */}
                                <div className="flex-1 flex flex-col border-r border-border/40 p-6 space-y-8 overflow-y-auto">
                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <div className="flex items-center justify-between">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Target URL</label>
                                                <span className="text-[9px] font-bold text-purple-500 bg-purple-500/10 px-1.5 py-0.5 rounded">Dynamic</span>
                                            </div>
                                            <Input
                                                placeholder="https://instagram.com/{{username}}"
                                                className="font-mono text-xs h-10 bg-muted/20 border-border/60 focus:bg-background transition-all"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">The Agent's Goal</label>
                                            <textarea
                                                className="w-full min-h-[100px] p-4 rounded-2xl border border-border/60 bg-muted/10 text-sm font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 transition-all outline-none resize-none"
                                                placeholder="e.g. Find the 'Message' button, click it, and paste the outreach text. If a 'Follow' button is visible, click that first."
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Action Sequence</label>
                                            <Button variant="ghost" className="h-6 text-[10px] font-black text-purple-500 hover:bg-purple-500/5 p-0 uppercase tracking-widest">+ Add Step</Button>
                                        </div>

                                        <div className="space-y-3">
                                            {[
                                                { step: 1, action: "Navigate", detail: "Go to profile URL", completed: true },
                                                { step: 2, action: "Scroll", detail: "Scroll to view 'Message' button", completed: true },
                                                { step: 3, action: "Click", detail: "Click on the Message button", completed: false },
                                                { step: 4, action: "Type", detail: "Input the Outreach snippet", completed: false }
                                            ].map((item) => (
                                                <div key={item.step} className="group flex items-center gap-3 p-3 rounded-2xl bg-white border border-border shadow-sm hover:border-purple-500/40 transition-all cursor-pointer">
                                                    <div className={cn(
                                                        "w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black",
                                                        item.completed ? "bg-emerald-500 text-white" : "bg-purple-500/10 text-purple-500"
                                                    )}>
                                                        {item.step}
                                                    </div>
                                                    <div className="flex-1">
                                                        <span className="text-[11px] font-black uppercase tracking-widest text-foreground mr-2">{item.action}:</span>
                                                        <span className="text-[11px] text-muted-foreground font-medium">{item.detail}</span>
                                                    </div>
                                                    <Settings2 className="w-3.5 h-3.5 text-muted-foreground/0 group-hover:text-muted-foreground/50 transition-all" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex gap-3">
                                        <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-black text-amber-600 uppercase tracking-widest">Agent Tip</p>
                                            <p className="text-[10px] text-amber-600/80 font-medium leading-relaxed">Agents perform best when you specify what to do if an element is missing (Edge Cases).</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: Visual Debugger / Context */}
                                <div className="w-[450px] bg-muted/10 flex flex-col border-l border-border/40">
                                    <div className="p-4 border-b border-border/40 flex items-center justify-between h-[53px] bg-background">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Agent Visualizer</span>
                                        <Badge className="bg-emerald-500/10 text-emerald-600 border-none font-black text-[9px] h-5">Live Canvas</Badge>
                                    </div>

                                    <div className="p-6 space-y-6">
                                        {/* Mock Browser Context */}
                                        <div className="aspect-[4/3] rounded-3xl border border-border/60 bg-white shadow-xl overflow-hidden relative flex flex-col group">
                                            <div className="h-8 bg-muted/30 border-b border-border/40 flex items-center gap-2 px-3">
                                                <div className="flex gap-1.5">
                                                    <div className="w-2 h-2 rounded-full bg-red-400/50" />
                                                    <div className="w-2 h-2 rounded-full bg-amber-400/50" />
                                                    <div className="w-2 h-2 rounded-full bg-emerald-400/50" />
                                                </div>
                                                <div className="flex-1 bg-white/60 rounded-md h-5 border border-border/20 flex items-center px-2">
                                                    <span className="text-[8px] text-muted-foreground font-mono">instagram.com/sarah...</span>
                                                </div>
                                            </div>
                                            <div className="flex-1 p-4 relative bg-gray-50/50">
                                                {/* Visual elements */}
                                                <div className="w-16 h-16 rounded-full bg-muted/40 mb-4 animate-pulse" />
                                                <div className="space-y-2">
                                                    <div className="h-3 w-1/2 bg-muted/30 rounded" />
                                                    <div className="h-3 w-3/4 bg-muted/20 rounded" />
                                                </div>

                                                {/* Agent cursor overlay */}
                                                <div className="absolute top-1/2 left-1/2 -ml-2 -mt-2 w-4 h-4 bg-purple-500 rounded-full shadow-lg shadow-purple-500/40 animate-bounce opacity-80" />
                                                <div className="absolute inset-0 bg-purple-500/[0.02] flex items-center justify-center">
                                                    <div className="p-3 bg-white/80 backdrop-blur-md rounded-2xl border border-purple-500/20 shadow-2xl text-center scale-90">
                                                        <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-1">Agent Busy</p>
                                                        <p className="text-[9px] text-muted-foreground font-bold">Scanning for interactable elements...</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Execution Controls</h4>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="p-4 rounded-2xl bg-white border border-border shadow-sm space-y-1">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-foreground">Speed</p>
                                                    <p className="text-[9px] text-muted-foreground font-medium">Mimic human patterns</p>
                                                </div>
                                                <div className="p-4 rounded-2xl bg-white border border-border shadow-sm space-y-1">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-foreground">Proxies</p>
                                                    <p className="text-[9px] text-emerald-500 font-bold">Encrypted / US Residential</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 border-t border-border/40 flex justify-end gap-3 bg-muted/20 shrink-0">
                                <Button variant="outline" onClick={handleBack} className="text-xs font-bold h-9 px-4">Back to select</Button>
                                <Button onClick={() => onOpenChange(false)} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs px-6 h-9 shadow-lg shadow-primary/20">
                                    Activate Agent Step
                                </Button>
                            </div>
                        </div>
                    ) : view === "automatic_email" ? (
                        <div className="p-6 space-y-6">
                            <div className="p-4 rounded-xl border border-border/60 flex gap-4 relative">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                                    <Mail className="w-5 h-5 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-bold text-sm text-foreground">Automatic email</span>
                                        <Badge variant="secondary" className="bg-primary/10 text-primary border-none h-5 px-1.5 gap-1 font-semibold text-[10px]"><Sparkles className="w-2.5 h-2.5" /> AI available!</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground leading-relaxed pr-20">Sends automatically to the prospect based on the schedule—no action needed.</p>
                                </div>
                                <Button variant="ghost" className="absolute right-4 top-4 text-xs font-bold text-primary p-0 h-auto" onClick={handleBack}>Change step</Button>
                            </div>
                            <div className="space-y-3">
                                <label className="text-xs font-bold block">When to start this step:</label>
                                <div className="flex items-center gap-3 mt-2">
                                    <Input value={waitValue} onChange={(e) => setWaitValue(e.target.value)} className="w-16 h-9 font-bold text-center" />
                                    <Select defaultValue="days">
                                        <SelectTrigger className="w-32 h-9"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="minutes">minutes</SelectItem>
                                            <SelectItem value="hours">hours</SelectItem>
                                            <SelectItem value="days">days</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <span className="text-sm font-bold">after the previous step</span>
                                </div>
                            </div>
                            <div className="w-full h-px bg-border/40" />
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="advanced" className="border-none">
                                    <AccordionTrigger className="py-2 text-sm font-bold text-primary hover:no-underline justify-start gap-2">Show advanced settings</AccordionTrigger>
                                    <AccordionContent className="pt-2 pb-4">
                                        <div className="p-4 rounded-lg bg-muted/30 border space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5"><label className="text-xs font-bold">Thread this email</label><p className="text-[10px] text-muted-foreground">Send as a reply to previous email</p></div>
                                                <input type="checkbox" className="rounded border-gray-300 accent-primary w-4 h-4" defaultChecked />
                                            </div>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                            <div className="p-4 border-t border-border/40 flex justify-between items-center bg-muted/30 mt-auto -mx-6 -mb-6">
                                <Button variant="outline" onClick={handleBack} className="text-xs font-bold">Back</Button>
                                <Button onClick={handleContinue} className="bg-primary text-primary-foreground font-bold text-xs px-6">Continue</Button>
                            </div>
                        </div>
                    ) : (
                        // Template Editor View
                        <div className="flex flex-col flex-1 min-h-0 bg-background overflow-hidden relative">
                            <div className="flex flex-1 min-h-0">
                                <div className="flex-1 flex flex-col min-w-0">
                                    <div className="p-3 border-b border-border/40 flex items-center justify-between shrink-0 bg-background/95 h-[53px]">
                                        <h2 className="font-bold text-base">Edit template</h2>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant={isPromptMode ? "default" : "outline"}
                                                size="sm"
                                                className={cn("h-7 text-xs font-bold shadow-sm transition-all", isPromptMode && "bg-primary text-primary-foreground hover:bg-primary/90")}
                                                onClick={() => setIsPromptMode(!isPromptMode)}
                                            >
                                                {isPromptMode ? <Wand2 className="w-3.5 h-3.5 mr-1.5" /> : null}
                                                Email prompt mode
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={() => onOpenChange(false)}><X className="w-4 h-4" /></Button>
                                        </div>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-20">
                                        {!isPromptMode ? (
                                            <>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" id="reply" className="rounded border-border accent-primary w-4 h-4" />
                                                    <label htmlFor="reply" className="text-xs font-bold text-muted-foreground cursor-pointer">Reply to previous thread</label>
                                                </div>
                                                <div className="grid grid-cols-[1fr_auto] gap-4 items-end">
                                                    <div className="space-y-1.5 flex-1">
                                                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Subject</label>
                                                        <Input placeholder="Enter subject..." className="font-bold text-sm h-10 border-border/60 shadow-sm" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} />
                                                    </div>
                                                    <div className="space-y-1.5 w-[300px]">
                                                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Generate preview for</label>
                                                        <div className="flex gap-2">
                                                            <Select><SelectTrigger className="h-10 text-xs font-semibold shadow-sm"><SelectValue placeholder="Select contact" /></SelectTrigger><SelectContent><SelectItem value="1">Alex Thompson</SelectItem></SelectContent></Select>
                                                            <div className="flex bg-muted/30 rounded-lg p-1 border border-border/40 shrink-0">
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 bg-background shadow-sm rounded-md"><Monitor className="w-4 h-4" /></Button>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md text-muted-foreground"><Smartphone className="w-4 h-4" /></Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="border border-border/60 rounded-3xl flex flex-col min-h-[500px] shadow-sm bg-background/50 backdrop-blur-sm group/editor focus-within:border-primary/40 focus-within:shadow-xl focus-within:shadow-primary/5 transition-all duration-500">
                                                    <div className="flex-1 grid grid-cols-[1fr_320px] h-full">
                                                        <div className="flex flex-col h-full border-r border-border/20">
                                                            <div className="flex-1 p-8">
                                                                <textarea
                                                                    className="w-full h-full resize-none outline-none bg-transparent text-sm leading-relaxed font-medium placeholder:text-muted-foreground/30 focus:placeholder:text-muted-foreground/10 transition-colors"
                                                                    placeholder="Start writing your email here... Use {{firstName}} to personalize."
                                                                    value={emailBody}
                                                                    onChange={(e) => setEmailBody(e.target.value)}
                                                                />
                                                            </div>
                                                            <div className="p-4 border-t border-border/40 bg-muted/5 rounded-bl-3xl space-y-4">
                                                                <div className="flex items-center gap-4">
                                                                    <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Quick AI Actions:</span>
                                                                    <div className="flex gap-2">
                                                                        {["Draft Opener", "Add P.S. Line", "Polite Tone"].map(label => (
                                                                            <Badge
                                                                                variant="outline"
                                                                                key={label}
                                                                                className="cursor-pointer hover:bg-primary/10 hover:text-primary hover:border-primary/40 text-[9px] font-black px-2.5 py-1 bg-background shadow-xs transition-all"
                                                                            >
                                                                                {label}
                                                                            </Badge>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center justify-between">
                                                                    <Button
                                                                        size="sm"
                                                                        className="bg-primary hover:bg-primary/90 text-primary-foreground border-none gap-2 h-9 font-black text-[11px] px-5 rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                                                                        onClick={handleWriteWithAI}
                                                                        disabled={isGenerating}
                                                                    >
                                                                        {isGenerating ? (
                                                                            <><RotateCw className="w-4 h-4 animate-spin" /> GENERATING...</>
                                                                        ) : (
                                                                            <><Sparkles className="w-4 h-4" /> WRITE WITH AI</>
                                                                        )}
                                                                    </Button>
                                                                    <div className="flex items-center bg-muted/30 p-1.5 rounded-xl border border-border/40">
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white hover:shadow-sm rounded-lg"><Type className="w-4 h-4" /></Button>
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white hover:shadow-sm rounded-lg"><LinkIcon className="w-4 h-4" /></Button>
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white hover:shadow-sm rounded-lg"><ImageIcon className="w-4 h-4" /></Button>
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white hover:shadow-sm rounded-lg"><Paperclip className="w-4 h-4" /></Button>
                                                                        <div className="w-px h-4 bg-border/60 mx-1" />
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white hover:shadow-sm rounded-lg"><Smile className="w-4 h-4" /></Button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="bg-muted/10 p-8 flex flex-col gap-6 relative overflow-hidden">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Real-time Analysis</span>
                                                                <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[9px] font-black uppercase">Good Health</Badge>
                                                            </div>
                                                            <div className="space-y-4">
                                                                <div className="h-2 w-full bg-muted/20 rounded-full overflow-hidden">
                                                                    <div className="h-full w-4/5 bg-emerald-500 rounded-full" />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <p className="text-[10px] text-muted-foreground font-bold flex justify-between">Spam Score <span>Excellent</span></p>
                                                                    <p className="text-[10px] text-muted-foreground font-bold flex justify-between">Readability <span>Professional</span></p>
                                                                </div>
                                                            </div>
                                                            <div className="flex-1 rounded-2xl border-2 border-dashed border-border/60 flex flex-col items-center justify-center p-6 text-center space-y-3 opacity-60">
                                                                <div className="w-12 h-12 rounded-2xl bg-muted/40 flex items-center justify-center">
                                                                    <Info className="w-6 h-6 text-muted-foreground/30" />
                                                                </div>
                                                                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed">Preview will automatically update as you select contacts.</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                                                    <div className="flex items-center justify-between">
                                                        <div className="space-y-1">
                                                            <h3 className="text-xl font-black tracking-tight flex items-center gap-2"><Bot className="w-6 h-6 text-primary" />AI Prompt Strategy</h3>
                                                            <p className="text-xs text-muted-foreground font-medium">Define high-level instructions for the AI to generate dynamic, hyper-personalized emails.</p>
                                                        </div>
                                                        <Badge className="bg-primary/10 text-primary border-none font-black text-[10px] uppercase tracking-widest px-3 h-6">Advanced Agent Mode</Badge>
                                                    </div>

                                                    <div className="grid grid-cols-[1fr_350px] gap-6">
                                                        <div className="space-y-4">
                                                            <div className="p-6 rounded-3xl border-2 border-primary/20 bg-primary/5 shadow-inner relative group">
                                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-3 block">Instruction Command</label>
                                                                <textarea
                                                                    className="w-full min-h-[220px] bg-transparent border-none outline-none resize-none font-bold text-lg leading-relaxed text-foreground"
                                                                    placeholder="e.g. Write a punchy outreach email..."
                                                                    value={promptText}
                                                                    onChange={(e) => {
                                                                        setPromptText(e.target.value);
                                                                        if (e.target.value.length % 10 === 0) triggerMockGen();
                                                                    }}
                                                                />
                                                                <div className="absolute right-4 bottom-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                    <Button variant="outline" size="sm" className="h-8 rounded-xl text-[10px] font-bold border-primary/20 text-primary bg-background">Save Prompt</Button>
                                                                    <Button size="sm" className="h-8 rounded-xl text-[10px] font-bold shadow-lg bg-primary">Test AI</Button>
                                                                </div>
                                                            </div>
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <div className="p-4 rounded-2xl bg-muted/30 border border-border/40 hover:bg-muted/50 transition-colors cursor-pointer group">
                                                                    <div className="flex items-center gap-2 mb-2"><Lightbulb className="w-3.5 h-3.5 text-amber-500" /><span className="text-[10px] font-black uppercase tracking-widest">Example Prompt #1</span></div>
                                                                    <p className="text-[11px] text-muted-foreground font-medium italic leading-relaxed">"Keep it ultra-short. Mention a specific detail from their bio."</p>
                                                                </div>
                                                                <div className="p-4 rounded-2xl bg-muted/30 border border-border/40 hover:bg-muted/50 transition-colors cursor-pointer group">
                                                                    <div className="flex items-center gap-2 mb-2"><Target className="w-3.5 h-3.5 text-emerald-500" /><span className="text-[10px] font-black uppercase tracking-widest">Example Prompt #2</span></div>
                                                                    <p className="text-[11px] text-muted-foreground font-medium italic leading-relaxed">"Focus on their high engagement rate. Propose long-term partnership."</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="space-y-6">
                                                            <div className="p-5 rounded-3xl bg-white border border-border shadow-sm space-y-5">
                                                                <div className="flex items-center gap-2 mb-1"><SlidersHorizontal className="w-4 h-4 text-primary" /><span className="text-xs font-black uppercase tracking-widest text-foreground">Generation Options</span></div>
                                                                <div className="space-y-3">
                                                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Response Tone</label>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {["Professional", "Casual", "Playful", "Direct"].map(tone => (
                                                                            <button
                                                                                key={tone}
                                                                                onClick={() => { setSelectedTone(tone); triggerMockGen(); }}
                                                                                className={cn(
                                                                                    "px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all",
                                                                                    tone === selectedTone ? "bg-primary text-white border-primary shadow-md" : "bg-muted/30 border-border/60 text-muted-foreground hover:border-primary/40"
                                                                                )}
                                                                            >
                                                                                {tone}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                                <div className="space-y-3">
                                                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Length Preference</label>
                                                                    <div className="flex gap-2">
                                                                        {["Short", "Balanced", "Detailed"].map(len => (
                                                                            <button
                                                                                key={len}
                                                                                onClick={() => { setSelectedLength(len); triggerMockGen(); }}
                                                                                className={cn(
                                                                                    "flex-1 py-1.5 rounded-xl text-[10px] font-bold border transition-all",
                                                                                    len === selectedLength ? "bg-primary text-white border-primary shadow-md" : "bg-muted/30 border-border/60 text-muted-foreground hover:border-primary/40"
                                                                                )}
                                                                            >
                                                                                {len}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                                <div className="w-full h-px bg-border/40" />
                                                                <div className="space-y-3">
                                                                    <div className="flex items-center justify-between mb-2"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">AI Guardrails</label><Settings2 className="w-3.5 h-3.5 text-muted-foreground/40" /></div>
                                                                    <div className="space-y-2">
                                                                        {guardrails.map(rule => (
                                                                            <div
                                                                                key={rule.label}
                                                                                onClick={() => handleToggleGuardrail(rule.label)}
                                                                                className="flex items-center justify-between p-2 rounded-xl bg-muted/30 border border-transparent hover:border-border/30 cursor-pointer"
                                                                            >
                                                                                <span className="text-[10px] font-bold text-muted-foreground">{rule.label}</span>
                                                                                <div className={cn("w-7 h-4 rounded-full transition-colors relative", rule.active ? "bg-primary" : "bg-muted")}>
                                                                                    <div className={cn("absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all", rule.active ? "right-0.5" : "left-0.5")} />
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="w-[320px] bg-muted/10 flex flex-col shrink-0 border-l border-border/40">
                                    <div className="p-3 border-b border-border/40 flex items-center justify-between h-[53px]">
                                        <div className="flex items-center gap-2"><h3 className="font-bold text-xs text-primary uppercase tracking-widest pl-1">{isPromptMode ? "Data Sources" : "Insert AI variable"}</h3><Info className="w-3.5 h-3.5 text-muted-foreground/50" /></div>
                                    </div>
                                    <div className="p-5 space-y-8 overflow-y-auto pb-20">
                                        {isPromptMode ? (
                                            <div className="space-y-6">
                                                <div className="space-y-3">
                                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Lead Context Used</h4>
                                                    <div className="space-y-2">
                                                        {[{ label: "Profile Bio", active: true }, { label: "Latest 3 Reels", active: true }, { label: "Engagement Rate", active: true }].map(ctx => (
                                                            <div key={ctx.label} className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-border/40 shadow-sm">
                                                                <div className={cn("w-2 h-2 rounded-full", ctx.active ? "bg-emerald-500" : "bg-muted")} />
                                                                <span className="text-[11px] font-bold text-foreground flex-1">{ctx.label}</span>
                                                                <input type="checkbox" defaultChecked={ctx.active} className="rounded accent-primary" />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="p-4 rounded-3xl bg-primary/10 border border-primary/20 space-y-3">
                                                    <div className="flex items-center gap-2">
                                                        <span className="animate-spin h-3 w-3"><Sparkles className={cn("h-full w-full text-primary", isGenerating && "block", !isGenerating && "hidden")} /></span>
                                                        {!isGenerating && <Sparkles className="w-3.5 h-3.5 text-primary" />}
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Live Test</span>
                                                    </div>
                                                    <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">Generated with rule for <span className="text-primary font-bold">@sarah_styles</span></p>
                                                    <div className={cn("bg-white/50 rounded-xl p-3 border border-border/40 transition-all duration-500", isGenerating && "opacity-40 scale-95 blur-[1px]")}>
                                                        <p className="text-[9px] font-bold leading-tight">
                                                            {isGenerating ? "AI is thinking..." : `"Hey Sarah! That blue dress transition Reel was ${guardrails[0].active ? "fire" : "🔥"}. ${selectedTone === "Direct" ? "Let's work together." : "Would love to jump on a call and discuss a partnership!"}"`}
                                                        </p>
                                                    </div>
                                                    <Button variant="link" className="h-auto p-0 text-[10px] font-bold text-primary hover:no-underline" onClick={triggerMockGen} disabled={isGenerating}>
                                                        {isGenerating ? "Regenerating..." : "Regenerate sample →"}
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Contact Variables</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {["firstName", "lastName", "platform", "handle", "email", "company"].map(variable => (
                                                            <Badge
                                                                key={variable}
                                                                variant="outline"
                                                                className="h-7 px-3 rounded-lg border-border/40 bg-white text-[10px] font-bold text-muted-foreground cursor-pointer hover:border-primary/40 hover:text-primary transition-all shadow-sm"
                                                            >
                                                                {`{{${variable}}}`}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* FIXED FOOTER - No longer absolute, standard flex child */}
                            <div className="p-4 border-t border-border/40 flex justify-between items-center bg-muted/20 shrink-0 w-full z-20">
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-2">
                                        <input type="checkbox" id="sig" className="rounded border-border accent-primary w-3.5 h-3.5" defaultChecked />
                                        <label htmlFor="sig" className="text-xs font-bold text-muted-foreground cursor-pointer">Include signature</label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input type="checkbox" id="save-template" className="rounded border-border accent-primary w-3.5 h-3.5" />
                                        <label htmlFor="save-template" className="text-xs font-bold text-muted-foreground cursor-pointer">Save as new template</label>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <Button variant="outline" onClick={handleBack} className="text-xs font-bold h-9 px-4">Cancel</Button>
                                    <Button onClick={() => onOpenChange(false)} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs px-6 h-9">Save Step</Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
