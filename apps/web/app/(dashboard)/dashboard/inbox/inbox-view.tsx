"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    Filter,
    MoreHorizontal,
    Phone,
    Video,
    MoreVertical,
    Sparkles,
    Send,
    Paperclip,
    Smile,
    Calendar,
    CheckCircle2,
    Clock,
    Flame,
    Snowflake,
    ThermometerSun,
    Instagram,
    Linkedin,
    Mail,
    Edit3,
    Check,
    MessageSquare,
    UserPlus,
    RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InviteTeamDialog } from "@/components/dashboard/invite-team-dialog";
import { toast } from "sonner";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// Mock Data
import { fetchLeads, fetchReplies, sendSimulatedReply, ConversationItem, fetchSuggestion, sendReply, updateLead } from "@/lib/api";

// Helper to map Lead status to Inbox tabs
// Tabs: HOT (Replied/Interested), PENDING (Contacted), TODAY (Cold/New)
const getTabForStatus = (status: string) => {
    if (["Replied", "Interested", "Active"].includes(status)) return "hot";
    if (["Contacted", "Pending"].includes(status)) return "warm";
    return "cold";
};

const getStatusColor = (status: string) => {
    if (["Replied", "Interested", "Active"].includes(status)) return "primary";
    if (["Contacted", "Pending"].includes(status)) return "amber";
    return "slate";
};

export default function InboxClientPage() {
    const [leads, setLeads] = useState<any[]>([]);
    const [messages, setMessages] = useState<ConversationItem[]>([]);
    const [selectedLead, setSelectedLead] = useState<any>(null);
    const [replyText, setReplyText] = useState("");
    const [activeTab, setActiveTab] = useState("hot");
    const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [aiSuggestion, setAiSuggestion] = useState<string>("");
    const [aiConfidence, setAiConfidence] = useState<number>(0);
    const [isSuggesting, setIsSuggesting] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, selectedLead]);

    const loadReplies = async () => {
        try {
            const data = await fetchReplies();
            setMessages(data);
        } catch (error) {
            console.error("Failed to fetch replies", error);
        }
    }

    const refreshLeads = async (showLoading = true) => {
        if (showLoading) setIsLoading(true);
        try {
            await loadReplies();
            const data = await fetchLeads();
            // Process leads to match UI structure
            // Sort by score desc
            // Process leads
            const processed = data.map((l: any) => ({
                id: String(l.id), // Ensure ID is string
                email: l.email,
                leadName: l.name,
                score: l.score || 50,
                platform: l.platform || "Direct",
                category: "Influencer",
                leadAvatar: l.avatar,
                status: l.stage,
                statusColor: getStatusColor(l.stage),
                lastMessage: l.last_activity || "No messages yet",
                timeValue: "1h",
                tags: [l.stage],
                unread: false,
                temperature: getTabForStatus(l.stage),
                sequenceName: l.sequence_name || (l.sequence_id ? `Sequence #${l.sequence_id}` : "Manual Outreach")
            })).filter((l: any) => l.id && l.id !== 'undefined');

            // Deduplicate processed leads by ID before setting state
            const uniqueLeads = Array.from(new Map(processed.map((item: any) => [item.id, item])).values());

            setLeads(uniqueLeads);

            // Sync selected lead with refreshed data
            if (selectedLead) {
                const refreshedSelected = uniqueLeads.find((l: any) => l.id === selectedLead.id);
                if (refreshedSelected) {
                    // Only update if it's actually a different object or data might have changed
                    // but to avoid the useEffect loop, the dependency change to .id is key.
                    setSelectedLead(refreshedSelected);
                }
            } else if (uniqueLeads.length > 0) {
                // Initial selection: prefer HOT tab if available
                const firstInTab = uniqueLeads.find((l: any) => l.temperature === activeTab);
                if (firstInTab) setSelectedLead(firstInTab);
                else setSelectedLead(uniqueLeads[0]);
            }

            console.log("INBOX_DEBUG: Leads", uniqueLeads);
            console.log("INBOX_DEBUG: Selected Lead", selectedLead);
            console.log("INBOX_DEBUG: Messages", messages);
        } catch (error) {
            console.error("Failed to fetch inbox leads", error);
        } finally {
            if (showLoading) setIsLoading(false);
        }
    };

    const handleSimulateReply = async (lead: any) => {
        if (!lead || !lead.email) {
            toast.error("No email found for this lead to simulate reply.");
            return;
        }

        const mockBody = `This is a simulated reply from ${lead.leadName}. "I am interested in your offer! Let's discuss rates."`;

        try {
            const newReply = await sendSimulatedReply({
                sender_email: lead.email,
                subject: "Re: Partnership Inquiry",
                body: mockBody
            });
            // Update UI
            setMessages(prev => [newReply, ...prev]);
            toast.success("Reply simulated! Check the Hot tab or refresh to see status update.");
            // Ideally refresh leads to see status change too
            refreshLeads();
        } catch (e) {
            console.error(e);
            toast.error("Failed to simulate reply");
        }
    };

    // Initial load and Polling
    useEffect(() => {
        refreshLeads(true);

        // Poll for new messages every 15 seconds
        const intervalId = setInterval(() => {
            if (!isSuggesting) { // Don't refresh if user is interacting with AI
                refreshLeads(false); // Background refresh
            }
        }, 15000);

        return () => clearInterval(intervalId);
    }, [isSuggesting]);

    // Fetch AI suggestion when selectedLead changes
    useEffect(() => {
        if (selectedLead && selectedLead.id) {
            setAiSuggestion("");
            const getSuggestion = async () => {
                setIsSuggesting(true);
                try {
                    const res = await fetchSuggestion(selectedLead.id);
                    setAiSuggestion(res.suggestion);
                    setAiConfidence(res.confidence);
                } catch (e) {
                    console.error("Failed to get suggestion", e);
                    setAiSuggestion("Unable to generate suggestion at this time.");
                    setAiConfidence(0);
                } finally {
                    setIsSuggesting(false);
                }
            };
            getSuggestion();
        } else {
            setAiSuggestion("");
        }
    }, [selectedLead?.id]);

    const filteredConversations = leads.filter(l => l.temperature === activeTab);

    const handleSendReply = async (body: string, status: string = "Contacted") => {
        if (!selectedLead || !body.trim()) {
            toast.error("Please enter a message to send.");
            return;
        }

        try {
            await sendReply(selectedLead.id, body, "Re: Partnership Inquiry", status);
            toast.success("Reply sent successfully!");
            setReplyText("");
            // Refresh conversation to see new message (if we fetch outgoing logs too)
            refreshLeads();
        } catch (e) {
            console.error(e);
            toast.error("Failed to send reply. Please try again.");
        }
    };

    const handleStatusUpdate = async (newStatus: string) => {
        if (!selectedLead) return;

        // Optimistic update
        const updatedLead = { ...selectedLead, status: newStatus, statusColor: getStatusColor(newStatus), temperature: getTabForStatus(newStatus) };
        setSelectedLead(updatedLead);

        setLeads(prev => prev.map(l => l.id === selectedLead.id ? updatedLead : l));

        try {
            await updateLead(selectedLead.id, { stage: newStatus });
            toast.success(`Status updated to ${newStatus}`);
        } catch (e) {
            console.error(e);
            toast.error("Failed to update status");
            refreshLeads();
        }
    };

    return (
        <div className="h-[82vh] min-h-[500px] w-full bg-background -m-4 p-4 md:m-0 md:p-0 flex flex-col gap-4">
            {/* New Header Section */}
            <div className="flex items-center justify-between shrink-0 px-1">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#3B6648] rounded-xl flex items-center justify-center shadow-sm">
                        <MessageSquare className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-extrabold text-[#0F172A] leading-tight tracking-tight">Recruitment Inbox</h1>
                        <p className="text-[10px] font-bold text-[#475569] tracking-[0.15em] uppercase mt-0.5">Partner Conversation Hub</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Status Pills */}
                    <div className="flex items-center gap-2 mr-2">
                        <button
                            onClick={() => setActiveTab('hot')}
                            className={cn(
                                "h-8 px-4 rounded-full flex items-center gap-2 text-[10px] font-black tracking-wide transition-all",
                                activeTab === 'hot'
                                    ? "bg-[#FFE4D6] text-[#FF5D00] ring-2 ring-[#FF5D00]/20"
                                    : "bg-[#FFE4D6]/50 text-[#FF5D00]/70 hover:bg-[#FFE4D6]"
                            )}
                        >
                            HOT <span className="text-xs">{leads.filter(l => l.temperature === 'hot').length}</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('warm')}
                            className={cn(
                                "h-8 px-4 rounded-full flex items-center gap-2 text-[10px] font-black tracking-wide transition-all",
                                activeTab === 'warm'
                                    ? "bg-[#FFF4D6] text-[#FFB800] ring-2 ring-[#FFB800]/20"
                                    : "bg-[#FFF4D6]/50 text-[#FFB800]/70 hover:bg-[#FFF4D6]"
                            )}
                        >
                            PENDING <span className="text-xs">{leads.filter(l => l.temperature === 'warm').length}</span>
                        </button>
                        {/* <button
                            onClick={() => setActiveTab('cold')}
                            className={cn(
                                "h-8 px-4 rounded-full flex items-center gap-2 text-[10px] font-black tracking-wide transition-all",
                                activeTab === 'cold'
                                    ? "bg-[#E2F5EA] text-[#22C55E] ring-2 ring-[#22C55E]/20"
                                    : "bg-[#E2F5EA]/50 text-[#22C55E]/70 hover:bg-[#E2F5EA]"
                            )}
                        >
                            TODAY <span className="text-xs">{leads.filter(l => l.temperature === 'cold').length}</span>
                        </button> */}
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => refreshLeads()}
                        disabled={isLoading}
                        className="h-8 w-8 p-0 rounded-lg border-border/30 bg-card/60 backdrop-blur-sm"
                    >
                        <RefreshCw className={cn("w-3.5 h-3.5", isLoading && "animate-spin")} />
                    </Button>


                </div>
            </div>

            <div className="grid grid-cols-12 flex-1 gap-3 min-h-0">
                {/* LEFT COLUMN: Conversation List */}
                <div className="col-span-3 flex flex-col gap-3 h-full min-h-0">
                    {/* Search - Moved to top of column */}
                    <div className="relative shrink-0">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                        <Input
                            placeholder="Search creators..."
                            className="pl-8 h-9 text-xs bg-white dark:bg-zinc-900 border-transparent shadow-sm focus-visible:ring-1 focus-visible:ring-primary/50 rounded-lg transition-all hover:bg-white/80"
                        />
                    </div>

                    {/* Conversions List */}
                    <div className="flex-1 -mx-2 px-2 overflow-y-auto">
                        <div className="space-y-2 pb-4">


                            {!isLoading && filteredConversations.length === 0 && (
                                <div className="p-4 text-center text-xs text-muted-foreground">No conversations in {activeTab.toUpperCase()}</div>
                            )}

                            {filteredConversations.map((conv) => (
                                <div
                                    key={conv.id}
                                    onClick={() => setSelectedLead(conv)}
                                    className={cn(
                                        "p-3 rounded-xl cursor-pointer transition-all border relative group",
                                        selectedLead?.id === conv.id
                                            ? "bg-primary border-primary shadow-md shadow-primary/20"
                                            : "bg-white dark:bg-zinc-900 border-border hover:border-primary/30 dark:hover:border-primary/30 hover:shadow-sm"
                                    )}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2.5">
                                            <Avatar className={cn(
                                                "w-8 h-8 border-2",
                                                selectedLead?.id === conv.id ? "border-primary-foreground/30" : "border-gray-100"
                                            )}>
                                                <AvatarImage src={conv.leadAvatar} />
                                                <AvatarFallback className={cn(
                                                    "text-xs",
                                                    selectedLead?.id === conv.id ? "bg-primary-foreground/20 text-white" : "bg-gray-100 text-gray-600"
                                                )}>
                                                    {conv.leadName?.charAt(0)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <h3 className={cn(
                                                    "text-xs font-bold leading-tight",
                                                    selectedLead?.id === conv.id ? "text-white" : "text-foreground"
                                                )}>
                                                    {conv.leadName}
                                                </h3>
                                                <div className={cn(
                                                    "flex items-center gap-1.5 text-[9px] mt-0.5",
                                                    selectedLead?.id === conv.id ? "text-primary-foreground/80" : "text-muted-foreground"
                                                )}>
                                                    {conv.platform === 'Instagram' && <Instagram className="w-2.5 h-2.5" />}
                                                    {conv.platform === 'Twitter' && <span className="text-[8px]">𝕏</span>}
                                                    <span>•</span>
                                                    <span>{conv.category}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-1">
                                            {selectedLead?.id === conv.id ? (
                                                <div className="flex items-center text-primary-foreground/80 gap-1">
                                                    <Flame className="w-2.5 h-2.5 fill-primary-foreground/80" />
                                                    <span className="text-[9px] font-bold">{conv.timeValue}</span>
                                                </div>
                                            ) : (
                                                activeTab === 'hot' && <Flame className="w-2.5 h-2.5 text-rose-500 fill-rose-500" />
                                            )}
                                        </div>
                                    </div>

                                    <p className={cn(
                                        "text-[11px] line-clamp-2 leading-relaxed mb-2.5",
                                        selectedLead?.id === conv.id ? "text-primary-foreground/90" : "text-muted-foreground"
                                    )}>
                                        "{conv.lastMessage}"
                                    </p>

                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-1">
                                            {conv.tags.map((tag: string, i: number) => (
                                                <Badge
                                                    key={i}
                                                    variant="secondary"
                                                    className={cn(
                                                        "text-[9px] h-4 px-1.5 font-semibold uppercase tracking-wider rounded border-0",
                                                        selectedLead?.id === conv.id
                                                            ? "bg-white/20 text-white"
                                                            : i === 0
                                                                ? "bg-primary/20 text-primary dark:bg-primary/20 dark:text-primary-foreground"
                                                                : "bg-gray-100 text-gray-500 dark:bg-zinc-800"
                                                    )}
                                                >
                                                    {tag}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* COMBINED MAIN CONTAINER: Chat & AI */}
                <div className="col-span-9 flex h-full bg-white dark:bg-zinc-900 rounded-xl border shadow-sm overflow-hidden">
                    {selectedLead ? (
                        <>
                            {/* CHAT AREA (Left Side) */}
                            <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-zinc-900 relative">
                                {/* Chat Header */}
                                <div className="h-12 px-4 border-b flex items-center justify-between bg-white dark:bg-zinc-900 z-10 shrink-0">
                                    <div className="flex items-center gap-2.5">
                                        <div className="relative">
                                            <Avatar className="w-8 h-8 border border-border">
                                                <AvatarImage src={selectedLead.leadAvatar} />
                                                <AvatarFallback className="text-xs">{selectedLead.leadName?.[0]}</AvatarFallback>
                                            </Avatar>
                                            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-primary border-[1.5px] border-white rounded-full"></span>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h2 className="text-sm font-bold text-foreground">{selectedLead.leadName}</h2>

                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                                                <div className="flex items-center gap-1 font-medium text-foreground/80">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                                                    {selectedLead.sequenceName}
                                                </div>
                                                <div className="w-0.5 h-0.5 rounded-full bg-border" />
                                                <div className="flex items-center gap-1">
                                                    <Instagram className="w-2.5 h-2.5" />
                                                    <span>Instagram</span>
                                                </div>

                                            </div>
                                        </div>
                                    </div>


                                </div>

                                {/* Messages */}
                                <div className="flex-1 p-4 bg-white dark:bg-zinc-950/20 overflow-y-auto">
                                    <div className="space-y-4">
                                        <div className="flex justify-center">
                                            <span className="text-[9px] font-medium text-muted-foreground bg-gray-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
                                                Recent Activity
                                            </span>
                                        </div>

                                        {/* Display Messages in Conversation */}
                                        {/* Since we don't have full thread history in one API yet, we show:
                                            1. Initial mock outgoing (or real outgoing if we fetched EmailLogs)
                                            2. Incoming replies from backend
                                        */}

                                        {/* TODO: Fetch EmailLogs for this lead and interleave with replies */}
                                        {/* For now, just showing replies for this lead */}

                                        {messages.filter(m => String(m.lead_id) === String(selectedLead.id)).length === 0 && (
                                            <div className="text-center text-xs text-muted-foreground italic my-4">
                                                No incoming replies yet.
                                            </div>
                                        )}

                                        {messages
                                            .filter(m => String(m.lead_id) === String(selectedLead.id))
                                            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
                                            .map((msg, index, arr) => {
                                                const isCreator = msg.direction === "inbound";
                                                const showAvatar = index === 0 || arr[index - 1].direction !== msg.direction;

                                                return (
                                                    <div key={msg.id} className={cn(
                                                        "flex gap-3 w-full mb-4",
                                                        isCreator ? "justify-start" : "justify-end"
                                                    )}>
                                                        {/* Creator Avatar (Left) */}
                                                        {isCreator && (
                                                            <Avatar className={cn("w-8 h-8 shrink-0 mt-1 border border-border shadow-sm", !showAvatar && "invisible")}>
                                                                <AvatarImage src={selectedLead.leadAvatar} />
                                                                <AvatarFallback className="bg-gray-100 text-[10px] text-muted-foreground font-bold">
                                                                    {selectedLead.leadName?.substring(0, 2).toUpperCase()}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                        )}

                                                        <div className={cn(
                                                            "flex flex-col gap-1 max-w-[75%] group",
                                                            isCreator ? "items-start" : "items-end"
                                                        )}>
                                                            {/* Name Label (Optional, maybe only on first message of group) */}
                                                            {showAvatar && (
                                                                <span className="text-[10px] text-muted-foreground font-semibold ml-1 mb-0.5">
                                                                    {isCreator ? selectedLead.leadName : "You"}
                                                                </span>
                                                            )}

                                                            <div className={cn(
                                                                "p-3.5 shadow-sm text-sm leading-relaxed whitespace-pre-wrap text-foreground relative group transition-all",
                                                                isCreator
                                                                    ? "bg-white dark:bg-zinc-800 border border-gray-100 dark:border-zinc-700 text-gray-800 dark:text-zinc-100 rounded-2xl rounded-tl-none shadow-sm"
                                                                    : "bg-[#3B6648] text-white rounded-2xl rounded-tr-none shadow-md shadow-[#3B6648]/10"
                                                            )}>
                                                                {(() => {
                                                                    let text = msg.body || "";
                                                                    const onWroteMatch = text.match(/On\s+.+wrote:/i);
                                                                    if (onWroteMatch && onWroteMatch.index !== undefined) {
                                                                        text = text.substring(0, onWroteMatch.index);
                                                                    }
                                                                    const dividerMatch = text.match(/-+\s*Original Message\s*-+/i);
                                                                    if (dividerMatch && dividerMatch.index !== undefined) {
                                                                        text = text.substring(0, dividerMatch.index);
                                                                    }
                                                                    text = text.split('\n').filter(line => !line.trim().startsWith('>')).join('\n');
                                                                    return text.trim();
                                                                })()}
                                                            </div>
                                                            <span className={cn(
                                                                "text-[9px] text-muted-foreground font-medium px-1 uppercase tracking-wide opacity-0 group-hover:opacity-100 transition-opacity",
                                                                isCreator ? "text-left" : "text-right"
                                                            )}>
                                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                                                            </span>
                                                        </div>

                                                        {/* User Avatar (Right) */}
                                                        {!isCreator && (
                                                            <Avatar className={cn("w-8 h-8 shrink-0 mt-1 border-2 border-white shadow-sm ring-1 ring-gray-100", !showAvatar && "invisible")}>
                                                                <AvatarFallback className="bg-[#3B6648] text-white text-[10px] font-bold">ME</AvatarFallback>
                                                            </Avatar>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        <div ref={messagesEndRef} />
                                    </div>
                                </div>

                                {/* Footer Input */}
                                <div className="p-3 bg-white dark:bg-zinc-900 border-t shrink-0">
                                    <div className="flex flex-col gap-2">
                                        <div className="relative">
                                            <Textarea
                                                value={replyText}
                                                onChange={(e) => setReplyText(e.target.value)}
                                                placeholder="Type manual reply..."
                                                className="pr-10 min-h-[40px] py-3 text-xs bg-gray-50 dark:bg-zinc-800 border-transparent focus-visible:ring-1 focus-visible:ring-primary/50 rounded-lg resize-none"
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleSendReply(replyText);
                                                    }
                                                }}
                                            />
                                            <Button
                                                size="icon"
                                                className="absolute right-1 top-1 h-8 w-8 bg-[#3B6648] hover:bg-[#2F523A] text-white rounded-md"
                                                onClick={() => handleSendReply(replyText)}
                                            >
                                                <Send className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>

                                        {/* Simulate Reply Button for Testing */}
                                        <div className="flex justify-between items-center">
                                            <div className="text-[8px] text-muted-foreground font-medium uppercase tracking-wider opacity-50">Manual reply pauses AI automation</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT SIDEBAR (AI & Details) */}
                            <div className="w-[320px] bg-gray-50/50 dark:bg-zinc-900/50 border-l border-border h-full overflow-y-auto shrink-0">
                                <div className="p-3 space-y-3">
                                    {/* AI Suggestion Card */}
                                    <Card className="border shadow-none bg-[#F6F5F0] dark:bg-zinc-900 overflow-hidden rounded-xl shrink-0">
                                        <div className="p-3 pb-2">
                                            <div className="flex items-center gap-1.5 text-[#3B6648] font-bold text-[10px] uppercase tracking-wider mb-2">
                                                <Sparkles className="w-3 h-3" />
                                                AI Suggestion
                                            </div>
                                            <div className="min-h-[60px]">
                                                <p className="text-xs font-semibold text-foreground leading-relaxed">
                                                    "{aiSuggestion || (selectedLead ? "..." : "Select a conversation to generate a suggestion.")}"
                                                </p>
                                            </div>
                                        </div>
                                        <div className="px-3 pb-3 flex items-center justify-end gap-2">
                                            <Badge variant="outline" className="text-[9px] text-[#3B6648] bg-[#3B6648]/10 border-[#3B6648]/20 h-5 px-2 rounded-full">
                                                Optimized
                                            </Badge>
                                        </div>
                                    </Card>

                                    {/* Action Buttons */}
                                    <div className="space-y-2 shrink-0">
                                        <Button
                                            className="w-full bg-[#3B6648] hover:bg-[#2F523A] text-white shadow-md shadow-[#3B6648]/20 h-9 rounded-lg text-[10px] font-bold uppercase tracking-wide"
                                            onClick={() => handleSendReply(aiSuggestion || "", "Contacted")}
                                            disabled={!aiSuggestion}
                                        >
                                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                                            Approve & Send
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full bg-white dark:bg-zinc-900 border-border hover:bg-gray-50 h-9 rounded-lg text-[10px] font-bold uppercase tracking-wide text-muted-foreground"
                                            onClick={() => setReplyText(aiSuggestion)}
                                            disabled={!aiSuggestion}
                                        >
                                            <Edit3 className="w-3.5 h-3.5 mr-1.5" />
                                            Edit Draft
                                        </Button>
                                    </div>


                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-muted-foreground text-xs">
                            Select a conversation
                        </div>
                    )}
                </div>
            </div>
            <InviteTeamDialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen} />
        </div >
    );
}
