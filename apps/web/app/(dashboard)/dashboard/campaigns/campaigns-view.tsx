"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Play,
    Pause,
    BarChart3,
    Users,
    Mail,
    MessageSquare,
    ArrowUpRight,
    Clock,
    AlertCircle,
    CheckCircle2,
    Calendar,
    Settings,
    Zap,
    Sparkles,
    ChevronRight,
    FileText,
    Copy,
    Trash2,
    PenTool,
    Loader2,
    X,
    Check,
    Info,
    Sparkle,
    Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { CreateSequenceDialog } from "@/components/dashboard/create-sequence-dialog";
import { NewSequenceDialog } from "@/components/dashboard/new-sequence-dialog";
import { AiSequenceDialog } from "@/components/dashboard/ai-sequence-dialog";
import { SequenceDetails } from "@/components/dashboard/sequence-details";
import { ArchiveConfirmDialog } from "@/components/dashboard/archive-confirm-dialog";
import { fetchSequences, createSequence, deleteSequence, updateSequence, fetchCreators } from "@/lib/api";
import { useState, useEffect, Suspense } from "react";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";

// Sequence Type Definition
interface Sequence {
    id: number | string;
    name: string;
    status: string;
    leads: number;
    active: number;
    replied: number;
    meetings: number;
    openRate: string;
    replyRate: string;
    lastActive: string;
    steps: any[];
    is_ai_generated: boolean;
    tags: string[];
    timezone?: string;
    send_start_time?: string;
    send_end_time?: string;
    send_days?: number[];
    use_contacts_time_zone?: boolean;
    skip_holidays?: boolean;
}

export default function CampaignsClientPage() {
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isNewSequenceDialogOpen, setIsNewSequenceDialogOpen] = useState(false);
    const [isAiSequenceDialogOpen, setIsAiSequenceDialogOpen] = useState(false);
    const [selectedSequence, setSelectedSequence] = useState<any | null>(null);
    const [sequences, setSequences] = useState<Sequence[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);
    const [sequenceToArchive, setSequenceToArchive] = useState<Sequence | null>(null);
    const [isArchiving, setIsArchiving] = useState(false);
    const [selectedSequenceIds, setSelectedSequenceIds] = useState<(number | string)[]>([]);
    const [totalSavedCreators, setTotalSavedCreators] = useState(0);
    const [archiveMode, setArchiveMode] = useState<"single" | "bulk">("single");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
    const [activeTab, setActiveTab] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const router = useRouter();
    const searchParams = useSearchParams();
    const campaignIdFromUrl = searchParams.get("id") || searchParams.get("campaign");

    const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const toggleSequenceSelection = (id: number | string) => {
        setSelectedSequenceIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const selectAllSequences = (checked: boolean) => {
        if (checked) {
            setSelectedSequenceIds(sequences.map(s => s.id));
        } else {
            setSelectedSequenceIds([]);
        }
    };

    useEffect(() => {
        loadSequences();
    }, []);

    const loadSequences = async () => {
        setIsLoading(true);
        try {
            const [sequencesData, creatorsData] = await Promise.all([
                fetchSequences(),
                fetchCreators().catch(() => [])
            ]);

            setTotalSavedCreators(creatorsData.length);

            // Map backend fields to frontend fields
            const mappedData = sequencesData.map((seq: any) => ({
                id: seq.id,
                name: seq.name,
                status: seq.status || "Draft",
                leads: seq.leads_count || 0,
                active: 0,
                replied: seq.replied_count || 0,
                meetings: 0,
                openRate: `${(seq.open_rate || 0).toFixed(1)}%`,
                replyRate: `${(seq.reply_rate || 0).toFixed(1)}%`,
                lastActive: seq.last_active ? new Date(seq.last_active).toLocaleDateString() : "Never",
                // Filter out schedule_config marker steps for the UI
                steps: (seq.steps || []).filter((s: any) => s.type !== "schedule_config"),
                timezone: seq.timezone || "UTC",
                send_start_time: seq.send_start_time || "09:00",
                send_end_time: seq.send_end_time || "17:00",
                send_days: seq.send_days || [0, 1, 2, 3, 4],
                use_contacts_time_zone: seq.use_contacts_time_zone ?? true,
                skip_holidays: seq.skip_holidays ?? true,
                is_ai_generated: seq.is_ai_generated || false,
                tags: seq.is_ai_generated ? ["AI Generated"] : ["From Scratch"]
            }));
            setSequences(mappedData);

            // If we have a campaign ID from URL, auto-select it
            if (campaignIdFromUrl) {
                const autoSelected = mappedData.find((s: Sequence) => s.id.toString() === campaignIdFromUrl);
                if (autoSelected) {
                    setSelectedSequence(autoSelected);
                }
            }
        } catch (error) {
            console.error("Failed to load sequences:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Active": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
            case "Paused": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
            case "Draft": return "bg-muted text-muted-foreground border-border";
            case "Completed": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
            default: return "bg-muted text-muted-foreground";
        }
    };

    const handleCreateSequence = async (name: string, schedule?: any) => {
        try {
            // Map day names to integers [0-6] for backend
            const dayMap: Record<string, number> = {
                "Mon": 0, "Tue": 1, "Wed": 2, "Thu": 3, "Fri": 4, "Sat": 5, "Sun": 6
            };

            const sendDays = schedule?.selectedDays
                ? schedule.selectedDays.map((d: string) => dayMap[d]).filter((d: any) => d !== undefined)
                : [0, 1, 2, 3, 4];

            const newSeqData = {
                name: name,
                status: "Draft",
                is_ai_generated: false,
                timezone: schedule?.timezone || "UTC",
                send_start_time: schedule?.startTime || "09:00",
                send_end_time: schedule?.endTime || "17:00",
                send_days: sendDays,
                steps: [], // Schedule is now root-level, no need for schedule_config step
                use_contacts_time_zone: true,
                skip_holidays: true
            };
            const created = await createSequence(newSeqData);

            // Map the newly created sequence to frontend format
            const mappedCreated = {
                id: created.id,
                name: created.name,
                status: created.status || "Draft",
                leads: created.leads_count || 0,
                active: 0,
                replied: created.replied_count || 0,
                meetings: 0,
                openRate: `${(created.open_rate || 0).toFixed(1)}%`,
                replyRate: `${(created.reply_rate || 0).toFixed(1)}%`,
                lastActive: "Just now",
                steps: created.steps || [],
                timezone: created.timezone,
                send_start_time: created.send_start_time,
                send_end_time: created.send_end_time,
                send_days: created.send_days,
                use_contacts_time_zone: created.use_contacts_time_zone ?? true,
                skip_holidays: created.skip_holidays ?? true,
                is_ai_generated: created.is_ai_generated || false,
                tags: created.is_ai_generated ? ["AI Generated"] : ["From Scratch"]
            };

            setSequences([mappedCreated, ...sequences]);
            setIsCreateDialogOpen(false);
            setIsNewSequenceDialogOpen(false);
        } catch (error) {
            console.error("Failed to create sequence:", error);
        }
    };

    const handleArchiveSequence = async () => {
        if (archiveMode === "bulk") {
            if (selectedSequenceIds.length === 0) return;
            setIsArchiving(true);
            try {
                await Promise.all(selectedSequenceIds.map(id => deleteSequence(id)));
                setSequences(sequences.filter(s => !selectedSequenceIds.includes(s.id)));
                showToast(`${selectedSequenceIds.length} sequences archived successfully`, "success");
                setSelectedSequenceIds([]);
                setIsArchiveDialogOpen(false);
            } catch (error) {
                console.error("Failed to archive sequences:", error);
                showToast("Failed to archive some sequences", "error");
            } finally {
                setIsArchiving(false);
            }
        } else {
            if (!sequenceToArchive) return;
            setIsArchiving(true);
            try {
                await deleteSequence(sequenceToArchive.id);
                setSequences(sequences.filter((s) => s.id !== sequenceToArchive.id));
                setIsArchiveDialogOpen(false);
                setSequenceToArchive(null);
                showToast("Sequence archived successfully", "success");
            } catch (error) {
                console.error("Failed to archive sequence:", error);
                showToast("Failed to archive sequence", "error");
            } finally {
                setIsArchiving(false);
            }
        }
    };

    const handleToggleSequenceStatus = async (seqId: number | string, currentStatus: string) => {
        const newStatus = currentStatus === "Active" ? "Paused" : "Active";
        try {
            await updateSequence(seqId, { status: newStatus });
            setSequences(sequences.map(s => s.id === seqId ? { ...s, status: newStatus } : s));
        } catch (error) {
            console.error("Failed to update sequence status:", error);
        }
    };
    const filteredSequences = sequences.filter(seq => {
        const matchesTab = activeTab === "all" || seq.status.toLowerCase() === activeTab.toLowerCase();
        const matchesSearch = seq.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesTab && matchesSearch;
    });

    if (selectedSequence) {
        return <SequenceDetails
            sequence={selectedSequence}
            onBack={() => {
                setSelectedSequence(null);
                loadSequences(); // Refresh list when coming back
            }}
            onUpdate={loadSequences} // Refresh list when saving
        />;
    }

    return (
        <div className="space-y-6 h-full flex flex-col">
            <CreateSequenceDialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
                onFromScratch={() => {
                    setIsCreateDialogOpen(false);
                    setIsNewSequenceDialogOpen(true);
                }}
                onAiAssisted={() => {
                    setIsCreateDialogOpen(false);
                    setIsAiSequenceDialogOpen(true);
                }}
            />
            <NewSequenceDialog
                open={isNewSequenceDialogOpen}
                onOpenChange={setIsNewSequenceDialogOpen}
                onBack={() => {
                    setIsNewSequenceDialogOpen(false);
                    setIsCreateDialogOpen(true);
                }}
                onCreate={handleCreateSequence}
            />
            <AiSequenceDialog
                open={isAiSequenceDialogOpen}
                onOpenChange={setIsAiSequenceDialogOpen}
                onGenerate={() => {
                    setIsAiSequenceDialogOpen(false);
                    loadSequences(); // Reload sequences after AI generation
                }}
            />
            <ArchiveConfirmDialog
                open={isArchiveDialogOpen}
                onOpenChange={setIsArchiveDialogOpen}
                onConfirm={handleArchiveSequence}
                sequenceName={sequenceToArchive?.name}
                count={archiveMode === "bulk" ? selectedSequenceIds.length : undefined}
                isLoading={isArchiving}
            />

            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20">
                        <Zap className="w-4 h-4 text-primary-foreground" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black tracking-tight">Campaigns</h1>
                        <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-[0.15em]">Automated Outreach Campaigns</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">

                    <Button onClick={() => setIsCreateDialogOpen(true)} size="sm" className="h-8 px-4 text-[9px] font-bold uppercase tracking-wide rounded-lg gap-1.5 shadow-md shadow-primary/10">
                        <Plus className="w-3 h-3" />
                        New Campaign
                    </Button>
                </div>
            </div>



            {/* Main Content */}
            <Card className="flex-1 border-none bg-card/70 backdrop-blur-md shadow-lg rounded-2xl flex flex-col overflow-hidden">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full">
                    <div className="p-3 border-b border-border/5 bg-muted/10 flex items-center justify-between gap-4">
                        <TabsList className="h-8 bg-card/50 p-1 rounded-lg">
                            <TabsTrigger value="all" className="text-[10px] h-6 px-4 font-bold uppercase tracking-wider">All</TabsTrigger>
                            <TabsTrigger value="active" className="text-[10px] h-6 px-4 font-bold uppercase tracking-wider text-emerald-500 data-[state=active]:bg-emerald-500/10">Active</TabsTrigger>
                            <TabsTrigger value="paused" className="text-[10px] h-6 px-4 font-bold uppercase tracking-wider text-amber-500 data-[state=active]:bg-amber-500/10">Paused</TabsTrigger>
                            <TabsTrigger value="draft" className="text-[10px] h-6 px-4 font-bold uppercase tracking-wider">Drafts</TabsTrigger>
                        </TabsList>
                        <div className="flex items-center gap-2 flex-1 justify-end">
                            <AnimatePresence>
                                {selectedSequenceIds.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="flex items-center gap-2 mr-2"
                                    >
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setSelectedSequenceIds([])}
                                            className="h-8 px-3 rounded-lg font-bold uppercase tracking-widest text-[9px] hover:bg-muted/50"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => {
                                                setArchiveMode("bulk");
                                                setIsArchiveDialogOpen(true);
                                            }}
                                            className="h-8 px-3 rounded-lg font-bold uppercase tracking-widest text-[9px] shadow-lg shadow-red-500/20"
                                            disabled={isArchiving}
                                        >
                                            Archive {selectedSequenceIds.length}
                                        </Button>
                                        <div className="w-px h-4 bg-border/10 mx-1" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <div className="relative max-w-[180px] w-full hidden sm:block">
                                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground/40" />
                                <Input
                                    placeholder="Search campaigns..."
                                    className="pl-7 h-8 bg-card/60 border-none text-[10px] rounded-lg focus:ring-1 ring-primary/20"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <ScrollArea className="flex-1">
                        <Table>
                            <TableHeader className="bg-muted/20 sticky top-0 z-10">
                                <TableRow className="border-border/5 hover:bg-transparent">
                                    <TableHead className="w-[40px] px-4">
                                        <Checkbox
                                            checked={sequences.length > 0 && selectedSequenceIds.length === sequences.length}
                                            onCheckedChange={selectAllSequences}
                                            className="rounded border-border/20"
                                        />
                                    </TableHead>
                                    <TableHead className="w-[80px] px-4 py-3 text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 text-center">Status</TableHead>
                                    <TableHead className="px-4 py-3 text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40">Campaign Details</TableHead>
                                    <TableHead className="px-4 py-3 text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 text-right">Leads</TableHead>
                                    <TableHead className="px-4 py-3 text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 text-right">Replied</TableHead>

                                    <TableHead className="px-4 py-3 text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 text-right">Activity</TableHead>
                                    <TableHead className="w-[50px] px-4"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell colSpan={8} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center gap-3">
                                                <div className="relative">
                                                    <div className="w-10 h-10 rounded-xl border-2 border-primary/20 border-t-primary animate-spin" />
                                                    <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                                                </div>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Loading Campaigns...</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredSequences.length === 0 ? (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell colSpan={8} className="h-[400px]">
                                            <div className="flex flex-col items-center justify-center max-w-[360px] mx-auto text-center py-12">
                                                <motion.div
                                                    initial={{ scale: 0.8, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    className="w-20 h-20 rounded-[32px] bg-primary/5 flex items-center justify-center mb-6 border border-primary/10 relative overflow-hidden group"
                                                >
                                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    <Zap className="w-10 h-10 text-primary group-hover:scale-110 transition-transform" />
                                                    <Sparkles className="absolute top-4 right-4 w-3 h-3 text-primary/40 animate-pulse" />
                                                </motion.div>
                                                <h3 className="text-xl font-black text-foreground mb-2">Build your first campaign</h3>
                                                <p className="text-[11px] text-muted-foreground font-medium mb-8 leading-relaxed">
                                                    Start an automated outreach campaign powered by AI. Start reaching out to influencers and scale your partnerships instantly.
                                                </p>
                                                <Button
                                                    onClick={() => setIsCreateDialogOpen(true)}
                                                    className="bg-primary text-primary-foreground font-black uppercase tracking-widest px-8 rounded-xl h-11 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs gap-2"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                    Create Campaign
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredSequences.map((seq, index) => (
                                        <motion.tr
                                            key={seq.id}
                                            initial={{ opacity: 0, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.03 }}
                                            className="border-border/5 cursor-pointer hover:bg-muted/30 transition-colors group"
                                            onClick={() => setSelectedSequence(seq)}
                                        >
                                            <TableCell className="px-4" onClick={(e) => e.stopPropagation()}>
                                                <Checkbox
                                                    checked={selectedSequenceIds.includes(seq.id)}
                                                    onCheckedChange={() => toggleSequenceSelection(seq.id)}
                                                    className="rounded border-border/20"
                                                />
                                            </TableCell>
                                            <TableCell className="px-4" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex flex-col items-center gap-1.5">
                                                    <Switch
                                                        checked={seq.status === "Active"}
                                                        onCheckedChange={() => handleToggleSequenceStatus(seq.id, seq.status)}
                                                        className="scale-75 data-[state=checked]:bg-emerald-500"
                                                    />
                                                    <Badge className={cn("border-none text-[8px] font-black uppercase tracking-wider h-4 px-1.5", getStatusColor(seq.status))}>
                                                        {seq.status}
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-[13px] font-black text-foreground group-hover:text-primary transition-colors">{seq.name}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest">{seq.steps.length} Phases</span>
                                                        <div className="w-1 h-1 rounded-full bg-border" />
                                                        <div className="flex gap-1">
                                                            {seq.tags.map(tag => (
                                                                <span key={tag} className="text-[9px] font-bold text-primary/60">{tag}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm font-black tabular-nums text-foreground">{seq.leads}</span>
                                                    <span className="text-[9px] font-bold text-muted-foreground/30 uppercase tracking-wider">Prospects</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm font-black tabular-nums text-foreground">{seq.replied}</span>
                                                    <span className="text-[9px] font-bold text-muted-foreground/30 uppercase tracking-wider">Replies</span>
                                                </div>
                                            </TableCell>

                                            <TableCell className="px-4 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-[10px] font-black text-foreground tabular-nums uppercase">{seq.lastActive}</span>
                                                    <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-widest">Last Pulse</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-muted" onClick={(e) => e.stopPropagation()}>
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-40">
                                                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedSequence(seq); }} className="text-xs font-bold gap-2">
                                                            <Eye className="w-3.5 h-3.5" /> View Campaign
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            className="text-xs font-bold gap-2 text-red-500 focus:text-red-500"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setArchiveMode("single");
                                                                setSequenceToArchive(seq);
                                                                setIsArchiveDialogOpen(true);
                                                            }}
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" /> Archive
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </motion.tr>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </Tabs>
            </Card>

            {/* Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="fixed bottom-12 right-12 z-[100]"
                    >
                        <div className={cn(
                            "flex items-center gap-3 px-6 py-4 rounded-3xl shadow-2xl border text-sm font-black backdrop-blur-3xl min-w-[320px] transition-all",
                            toast.type === "success" && "bg-primary/95 border-white/20 text-white shadow-primary/20",
                            toast.type === "error" && "bg-rose-600/95 border-white/20 text-white shadow-rose-900/20",
                            toast.type === "info" && "bg-zinc-900/95 border-white/10 text-white shadow-zinc-950/20"
                        )}>
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                "bg-white/20"
                            )}>
                                {toast.type === "success" && <Check className="w-4 h-4" />}
                                {toast.type === "error" && <AlertCircle className="w-4 h-4" />}
                                {toast.type === "info" && <Info className="w-4 h-4" />}
                            </div>
                            <span className="flex-1 tracking-tight">{toast.message}</span>
                            <X
                                className="w-4 h-4 opacity-50 hover:opacity-100 cursor-pointer transition-opacity"
                                onClick={() => setToast(null)}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
