"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { CreateContactDialog } from "@/components/dashboard/create-contact-dialog";
import {
  MessageSquare,
  ChevronRight,
  Star,
  MoreHorizontal,
  Share2,
  Workflow,
  Rocket,
  Plus,
  Mail,
  Sparkles,
  Pause,
  Pen,
  Play,
  Clock,
  Filter,
  Square,
  Minus,
  Timer,
  Search,
  ArrowUpDown,
  ChevronDown,
  Monitor,
  Bot,
  Upload,
  UserPlus,
  Wand2,
  Database,
  RotateCw,
  Smartphone,
  Eye,
  Settings2,
  Info,
  Send,
  Scissors,
  Link2,
  Image as ImageIcon,
  FileText,
  Code2,
  Braces,
  Calendar,
  Check,
  Type,
  Paperclip,
  Trash2,
  Users,
  Globe,
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AddStepDialog } from "@/components/dashboard/add-step-dialog";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  updateSequence,
  deleteSequence,
  generateEmail,
  fetchSequenceLeads,
  fetchEmailLogs,
  fetchActivityLogs,
  sendTestEmail,
  checkSpamScore,
  deleteLead,
  batchUpdateLeads,
  ConversationItem,
  fetchUser,
} from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";

interface Sequence {
  id: string | number;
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
  tags: string[];
  timezone?: string;
  send_start_time?: string;
  send_end_time?: string;
  send_days?: number[];
  use_contacts_time_zone?: boolean;
  skip_holidays?: boolean;
}

interface EmailLog {
  id: string;
  sender_email: string;
  recipient_email: string;
  subject: string;
  body: string;
  timestamp: string;
  direction: "inbound" | "outbound";
  is_read?: boolean;
}

interface ActivityLog {
  id: number;
  user: string;
  action: string;
  created_at: string;
}

const getActivityIcon = (action: string) => {
  const a = action.toLowerCase();
  if (a.includes("turned on") || a.includes("created"))
    return {
      icon: Play,
      color: "text-emerald-500",
      bg: "bg-emerald-100/50 dark:bg-emerald-900/20",
    };
  if (a.includes("turned off") || a.includes("deleted"))
    return {
      icon: Pause,
      color: "text-gray-400",
      bg: "bg-gray-100 dark:bg-zinc-800",
    };
  if (a.includes("updated") || a.includes("edited"))
    return {
      icon: Pen,
      color: "text-blue-500",
      bg: "bg-blue-100/50 dark:bg-blue-900/20",
    };
  if (a.includes("added a new lead"))
    return {
      icon: UserPlus,
      color: "text-indigo-500",
      bg: "bg-indigo-100/50 dark:bg-indigo-900/20",
    };
  if (a.includes("sent an outreach email"))
    return {
      icon: Send,
      color: "text-amber-500",
      bg: "bg-amber-100/50 dark:bg-amber-900/20",
    };
  return {
    icon: Info,
    color: "text-gray-400",
    bg: "bg-gray-100 dark:bg-zinc-800",
  };
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TIMEZONE_DATA: Record<string, string> = {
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

// --- Sequence Details Props ---
interface SequenceDetailsProps {
  sequence: Sequence;
  onBack: () => void;
  onUpdate?: () => void;
}

export function SequenceDetails({
  sequence,
  onBack,
  onUpdate,
}: SequenceDetailsProps) {
  const [isAddStepOpen, setIsAddStepOpen] = useState(false);
  const [activeContactFilter, setActiveContactFilter] = useState("Total");
  const [isCreateContactOpen, setIsCreateContactOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("editor");
  const [isStepExpanded, setIsStepExpanded] = useState(true);
  const [editorMode, setEditorMode] = useState<"standard" | "prompt">(
    "standard",
  );
  const [steps, setSteps] = useState<any[]>(sequence.steps || []); // Initialize with existing steps
  const [sequenceName, setSequenceName] = useState(sequence.name);
  const [sequenceStatus, setSequenceStatus] = useState(sequence.status);
  const [timezone, setTimezone] = useState(sequence.timezone || "UTC");
  const [sendStartTime, setSendStartTime] = useState(sequence.send_start_time || "09:00");
  const [sendEndTime, setSendEndTime] = useState(sequence.send_end_time || "17:00");
  const [sendDays, setSendDays] = useState<number[]>(sequence.send_days || [0, 1, 2, 3, 4]);
  const [useContactsTimeZone, setUseContactsTimeZone] = useState(sequence.use_contacts_time_zone !== false); // Default to true
  const [skipHolidays, setSkipHolidays] = useState(sequence.skip_holidays !== false); // Default to true
  const [isUpdating, setIsUpdating] = useState(false);
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [isLoadingEmailLogs, setIsLoadingEmailLogs] = useState(false);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [isLoadingActivityLogs, setIsLoadingActivityLogs] = useState(false);
  const [editingDelayIndex, setEditingDelayIndex] = useState<number | null>(
    null,
  );
  const [selectedContactId, setSelectedContactId] = useState<string>("");
  const [selectedLeadIds, setSelectedLeadIds] = useState<number[]>([]);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [user, setUser] = useState<{ full_name: string; brand?: { name: string } } | null>(null);

  useEffect(() => {
    fetchUser().then(setUser).catch(console.error);
  }, []);

  const handleToggleStatus = async (checked: boolean) => {
    const newStatus = checked ? "Active" : "Paused";
    try {
      await updateSequence(sequence.id, { status: newStatus });
      setSequenceStatus(newStatus);
      showToast(`Campaign ${newStatus === "Active" ? "activated" : "paused"} successfully`, "success");
      loadActivityLogs();
    } catch (error) {
      console.error("Failed to update status:", error);
      showToast("Failed to update campaign status", "error");
    }
  };

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadActivityLogs = async () => {
    setIsLoadingActivityLogs(true);
    try {
      const data = await fetchActivityLogs(sequence.id);
      setActivityLogs(data);
    } catch (error) {
      console.error("Failed to fetch activity logs:", error);
      setActivityLogs([]);
    } finally {
      setIsLoadingActivityLogs(false);
    }
  };

  const loadEmailLogs = async () => {
    setIsLoadingEmailLogs(true);
    try {
      const data = await fetchEmailLogs(sequence.id);
      setEmailLogs(data);
    } catch (error) {
      console.error("Failed to fetch email logs:", error);
      setEmailLogs([]);
    } finally {
      setIsLoadingEmailLogs(false);
    }
  };

  useEffect(() => {
    if (selectedContactId) {
      localStorage.setItem(`sequence_preview_contact_${sequence.id}`, selectedContactId);
    }
  }, [selectedContactId, sequence.id]);

  const fetchLeads = async () => {
    setIsLoadingLeads(true);
    try {
      const data = await fetchSequenceLeads(sequence.id);
      // Sort leads by ID descending (assuming higher ID = newer) or created_at if available
      // The API returns them unordered or DB ordered.
      // Let's assume the API return is consistent.
      setLeads(data);

      // Restore selection or default to first
      const savedId = localStorage.getItem(`sequence_preview_contact_${sequence.id}`);
      if (savedId && data.find((l: any) => String(l.id) === savedId)) {
        setSelectedContactId(savedId);
      } else if (data.length > 0) {
        // Default to the first one (most recent usually if query is DESC)
        setSelectedContactId(String(data[0].id));
      }

    } catch (error) {
      console.error("Failed to fetch leads:", error);
      setLeads([]);
    } finally {
      setIsLoadingLeads(false);
    }
  };

  const handleRemoveLead = async (leadId: number) => {
    if (!confirm("Are you sure you want to remove this contact?")) return;
    try {
      await deleteLead(leadId);
      fetchLeads(); // Refresh leads list
      loadActivityLogs(); // Refresh activity logs
    } catch (error) {
      console.error("Failed to remove lead:", error);
      showToast("Failed to remove contact. Please try again.", "error");
    }
  };

  const toggleLeadSelection = (leadId: number) => {
    setSelectedLeadIds(prev => prev.includes(leadId) ? prev.filter(id => id !== leadId) : [...prev, leadId]);
  };

  const selectAllLeads = () => {
    if (selectedLeadIds.length === filteredLeads.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredLeads.map(l => l.id));
    }
  };

  const handleBatchUpdateStage = async (stage: string) => {
    if (selectedLeadIds.length === 0) {
      showToast("Please select at least one contact.", "info");
      return;
    }

    try {
      await batchUpdateLeads({ lead_ids: selectedLeadIds, stage });
      fetchLeads();
      loadActivityLogs();
      setSelectedLeadIds([]);
      showToast(`Successfully updated ${selectedLeadIds.length} contacts to ${stage}`, "success");
    } catch (error) {
      console.error("Failed to update contacts:", error);
      showToast("Failed to update contacts. Please try again.", "error");
    }
  };

  // Sync state when sequence prop changes
  useEffect(() => {
    console.log("SequenceDetails: sync with props", sequence);
    const syncedSteps = (sequence.steps || []).map(
      (step: any, idx: number) => ({
        ...step,
        delay: step.delay ?? (idx === 0 ? 0 : 30),
        delayUnit: step.delayUnit ?? "minutes",
      }),
    );
    setSteps(syncedSteps);
    setSequenceName(sequence.name);
    setSequenceStatus(sequence.status);
    fetchLeads();
    loadEmailLogs();
    loadActivityLogs();
  }, [sequence.id, sequence.steps, sequence.name, sequence.status]);

  const handleSaveChanges = async () => {
    setIsUpdating(true);
    try {
      await updateSequence(sequence.id, {
        name: sequenceName,
        status: sequenceStatus,
        steps: steps,
        timezone: timezone,
        send_start_time: sendStartTime,
        send_end_time: sendEndTime,
        send_days: sendDays,
        use_contacts_time_zone: useContactsTimeZone,
        skip_holidays: skipHolidays,
      });
      if (onUpdate) onUpdate(); // Notify parent to refresh list
      showToast("Changes saved successfully", "success");
    } catch (error) {
      console.error("Failed to save changes:", error);
      showToast("Failed to save changes", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddStep = (type: string) => {
    setSteps([
      ...steps,
      {
        type,
        id: Date.now(),
        subject: "",
        body: "",
        prompt: "",
        systemPrompt: "",
        delay: steps.length === 0 ? 0 : 30,
        delayUnit: "minutes",
        isGenerating: false,
      },
    ]);
    setIsStepExpanded(true);
  };

  const handleUpdateStep = (index: number, field: string, value: any) => {
    const newSteps = [...steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setSteps(newSteps);
  };

  const handleGenerateFromPrompt = async (index: number, prompt: string) => {
    if (!prompt) return;

    handleUpdateStep(index, "isGenerating", true);
    const systemPrompt = steps[index].systemPrompt || "";
    const fullContext = systemPrompt
      ? `System Instructions: ${systemPrompt}`
      : "";

    try {
      const data = await generateEmail(prompt, fullContext);
      if (data.status === "completed" && data.email_draft) {
        const newSteps = [...steps];
        newSteps[index] = {
          ...newSteps[index],
          subject: data.email_draft.subject,
          body: data.email_draft.body,
          isGenerating: false,
        };
        setSteps(newSteps);
      } else {
        handleUpdateStep(index, "isGenerating", false);
      }
    } catch (error) {
      console.error(error);
      handleUpdateStep(index, "isGenerating", false);
    }
  };

  const handleWriteWithAI = async (index: number) => {
    const step = steps[index];
    const subject = step.subject || "";
    const body = step.body || "";

    // Create a prompt based on existing content or use a default
    let prompt = "";
    if (subject && body) {
      prompt = `Improve and enhance this email:\nSubject: ${subject}\nBody: ${body}`;
    } else if (subject) {
      prompt = `Write a professional outreach email with the subject: "${subject}"`;
    } else if (body) {
      prompt = `Improve this email draft and create an appropriate subject line:\n${body}`;
    } else {
      prompt = "Write a professional outreach email for influencer collaboration";
    }

    // Use the existing handleGenerateFromPrompt function
    await handleGenerateFromPrompt(index, prompt);
  };

  const handleSendTestEmail = async (index: number) => {
    const step = steps[index];

    if (!step.subject || !step.body) {
      showToast("Please add a subject and body to your email before sending a test.", "info");
      return;
    }

    const testEmail = prompt("Enter the email address to send the test to:");
    if (!testEmail) return;

    try {
      await sendTestEmail({
        to: testEmail,
        subject: step.subject,
        body: step.body,
      });
      showToast(`Test email sent successfully to ${testEmail}!`, "success");
    } catch (error) {
      console.error("Failed to send test email:", error);
      showToast("Failed to send test email. Please try again.", "error");
    }
  };

  const handleCheckSpamScore = async (index: number) => {
    const step = steps[index];

    if (!step.subject || !step.body) {
      showToast("Please add a subject and body to your email before checking spam score.", "info");
      return;
    }

    try {
      const result = await checkSpamScore({
        subject: step.subject,
        body: step.body,
      });

      const score = result.spam_score || 0;
      const rating = score < 3 ? "Excellent" : score < 5 ? "Good" : score < 7 ? "Fair" : "Poor";

      showToast(`Spam Score: ${score}/10 (${rating})`, "info");
    } catch (error) {
      console.error("Failed to check spam score:", error);
      showToast("Failed to check spam score. Please try again.", "error");
    }
  };

  // Computed filtered leads
  const filteredLeads = leads.filter(lead => {
    if (activeContactFilter === "Total") return true;
    return lead.stage === activeContactFilter;
  });

  return (
    <div className="h-full flex flex-col">
      <AddStepDialog open={isAddStepOpen} onOpenChange={setIsAddStepOpen} />
      <CreateContactDialog
        open={isCreateContactOpen}
        onOpenChange={setIsCreateContactOpen}
      />

      {/* ... rest of the component state/rendering ... */}

      {/* Top Navigation / Header */}
      <div className="flex flex-col gap-4 px-8 pt-6 pb-0 bg-background z-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span
            className="hover:text-foreground cursor-pointer transition-colors"
            onClick={onBack}
          >
            Campaigns
          </span>
          <ChevronRight className="w-4 h-4" />
          <span className="font-semibold text-foreground flex items-center gap-2">
            <input
              value={sequenceName}
              onChange={(e) => setSequenceName(e.target.value)}
              className="bg-transparent border-none focus:ring-0 p-0 text-2xl font-bold tracking-tight text-foreground w-auto min-w-[50px] focus:outline-none"
              style={{ width: `${Math.max(sequenceName.length, 5)}ch` }}
            />

          </span>

          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center">
              <Switch
                checked={sequenceStatus === "Active"}
                onCheckedChange={handleToggleStatus}
                className="data-[state=checked]:bg-primary scale-90"
              />
            </div>
          </div>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between border-b border-border/40">
            <TabsList className="bg-transparent p-0 gap-6 h-12">
              {[
                "Editor",
                "Contacts",
                "Emails",
                "Activity",
                "Settings",
              ].map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab.toLowerCase()}
                  className="h-12 rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 text-sm font-semibold text-muted-foreground shadow-none !bg-transparent data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:!bg-transparent data-[state=active]:!shadow-none hover:text-foreground transition-all duration-200 relative"
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>


          </div>

          <div className="flex-1 overflow-y-auto bg-[#FDFDFD] min-h-0">
            {/* EDITOR TAB */}
            <TabsContent value="editor" className="mt-0 outline-none">
              <div className="flex flex-col h-full ring-offset-background focus-visible:outline-none">
                {/* Editor Toolbar */}
                <div className="flex items-center justify-between px-8 py-4 bg-background border-b border-border/20 sticky top-0 z-10">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-lg font-bold text-xs gap-1 opacity-70 border-border/60"
                    >
                      {steps.length}{" "}
                      {steps.length === 1 ? "step" : "steps"}
                    </Button>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsStepExpanded(!isStepExpanded)}
                      className="h-9 rounded-lg font-bold text-xs text-muted-foreground hover:text-foreground border-border/60 gap-1.5 px-4 shadow-sm"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5" /> {isStepExpanded ? "Collapse steps" : "Expand steps"}
                    </Button>
                    <Button
                      onClick={handleSaveChanges}
                      disabled={isUpdating}
                      className="h-9 rounded-lg font-bold text-xs bg-primary hover:bg-primary/90 text-primary-foreground px-5 shadow-sm"
                    >
                      {isUpdating ? "Saving..." : "Save changes"}
                    </Button>
                  </div>
                </div>

                {/* Flow Canvas */}
                <ScrollArea className="flex-1">
                  <div className="h-full flex flex-col">
                    {steps.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[500px]">
                        <div className="relative mb-8">
                          <div className="w-24 h-24 rounded-[32px] bg-primary/[0.03] border border-primary/5 flex items-center justify-center rotate-12 animate-in zoom-in-50 duration-500">
                            <Send className="w-10 h-10 text-primary/40 -rotate-12" />
                          </div>
                          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white border border-border/40 shadow-sm flex items-center justify-center animate-bounce">
                            <Plus className="w-4 h-4 text-primary" />
                          </div>
                        </div>
                        <div className="text-center space-y-2 max-w-[280px] animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
                          <h3 className="text-xl font-black text-foreground tracking-tight">
                            Your campaign is empty
                          </h3>
                          <p className="text-sm font-bold text-muted-foreground leading-relaxed">
                            Add steps to build your automated outreach campaign.
                          </p>
                        </div>
                        <div className="mt-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button className="h-12 px-8 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-sm shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-3 group">
                                <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                                Add a step
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="center"
                              className="w-[280px] p-2 rounded-[24px] border-border/40 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
                            >
                              <div className="p-2 py-1 flex flex-col gap-0.5">
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleAddStep("automatic_email")
                                  }
                                  className="rounded-xl h-11 px-3 gap-3 cursor-pointer hover:bg-primary/5 focus:bg-primary/5 transition-colors"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary border border-primary/10 shrink-0">
                                    <Mail className="w-4 h-4" />
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="text-[11px] font-black text-foreground">
                                      Automatic email
                                    </span>
                                    <span className="text-[9px] font-bold text-muted-foreground/60">
                                      System sends automatically
                                    </span>
                                  </div>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleAddStep("manual_email")}
                                  className="rounded-xl h-11 px-3 gap-3 cursor-pointer hover:bg-muted/5 focus:bg-muted/5 transition-colors"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-muted/20 flex items-center justify-center text-muted-foreground border border-border/5 shrink-0">
                                    <Pen className="w-4 h-4" />
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="text-[11px] font-black text-foreground">
                                      Manual email
                                    </span>
                                    <span className="text-[9px] font-bold text-muted-foreground/60">
                                      Create a draft task
                                    </span>
                                  </div>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="my-1.5 opacity-40" />
                                <DropdownMenuItem
                                  disabled
                                  className="rounded-xl h-11 px-3 gap-3 cursor-not-allowed hover:bg-transparent opacity-60"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600 border border-green-500/10 shrink-0">
                                    <MessageSquare className="w-4 h-4" />
                                  </div>
                                  <div className="flex flex-col flex-1 min-w-0">
                                    <span className="text-[11px] font-black text-foreground truncate">
                                      WhatsApp message
                                    </span>
                                    <span className="text-[9px] font-bold text-muted-foreground/60">
                                      Direct message
                                    </span>
                                  </div>
                                  <Badge
                                    variant="outline"
                                    className="ml-auto text-[8px] font-black px-1.5 h-4 border-primary/20 text-primary uppercase tracking-tighter shrink-0"
                                  >
                                    Coming Soon
                                  </Badge>
                                </DropdownMenuItem>
                              </div>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ) : (
                      <div className="py-4 px-1 md:py-8 md:px-2 lg:py-12 lg:px-4 pb-32 max-w-[1400px] w-full flex flex-col items-center gap-0">
                        {steps.map((step, index) => (
                          <React.Fragment key={index}>
                            {/* Step Path Segment */}
                            <div className="flex flex-col items-center">
                              <div className="relative h-10 w-px bg-border/60">
                                <DropdownMenu
                                  open={editingDelayIndex === index}
                                  onOpenChange={(open) =>
                                    !open && setEditingDelayIndex(null)
                                  }
                                >
                                  <DropdownMenuTrigger asChild>
                                    <div
                                      className="absolute top-0 left-1/2 -translate-x-1/2 px-3 py-1 bg-white border border-border/60 rounded-full shadow-xs flex items-center gap-1.5 whitespace-nowrap -translate-y-1/2 cursor-pointer hover:border-primary/40 transition-all z-10"
                                      onClick={() =>
                                        setEditingDelayIndex(index)
                                      }
                                    >
                                      <Timer className="w-3 h-3 text-muted-foreground" />
                                      <span className="text-[10px] font-bold text-muted-foreground">
                                        {step.delay === 0
                                          ? "Send immediately"
                                          : `Send email in ${step.delay || 30} ${step.delayUnit || "minutes"}`}
                                      </span>
                                      <Pen className="w-2.5 h-2.5 text-muted-foreground/40" />
                                    </div>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent className="w-48 p-3 rounded-2xl shadow-2xl border-border/40">
                                    <div className="space-y-3">
                                      <div className="space-y-1.5">
                                        <label className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">
                                          Delay amount
                                        </label>
                                        <Input
                                          type="number"
                                          className="h-8 text-[10px] font-bold rounded-lg"
                                          value={step.delay ?? 30}
                                          onChange={(e) =>
                                            handleUpdateStep(
                                              index,
                                              "delay",
                                              parseInt(e.target.value) || 0,
                                            )
                                          }
                                        />
                                      </div>
                                      <div className="space-y-1.5">
                                        <label className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">
                                          Unit
                                        </label>
                                        <Select
                                          value={step.delayUnit || "minutes"}
                                          onValueChange={(val) =>
                                            handleUpdateStep(
                                              index,
                                              "delayUnit",
                                              val,
                                            )
                                          }
                                        >
                                          <SelectTrigger className="h-8 text-[10px] font-bold rounded-lg">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent className="rounded-xl">
                                            <SelectItem value="minutes">
                                              Minutes
                                            </SelectItem>
                                            <SelectItem value="hours">
                                              Hours
                                            </SelectItem>
                                            <SelectItem value="days">
                                              Days
                                            </SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    </div>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                              <div className="w-2.5 h-2.5 rounded-full bg-border/40 -mt-1 relative z-0" />
                            </div>

                            {/* Step Card Container */}
                            <div className="w-full relative group">
                              <div
                                className={cn(
                                  "w-full bg-white border-2 border-primary/20 rounded-[32px] shadow-2xl shadow-primary/5 overflow-hidden transition-all duration-500",
                                  !isStepExpanded && "max-h-[88px]",
                                )}
                              >
                                {/* Card Header */}
                                <div
                                  className="p-5 flex items-center justify-between cursor-pointer hover:bg-muted/5 transition-all duration-300 border-b border-border/5"
                                  onClick={() =>
                                    setIsStepExpanded(!isStepExpanded)
                                  }
                                >
                                  <div className="flex items-center gap-5">
                                    <div className="flex items-center gap-4">
                                      <div
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSequenceStatus(
                                            sequenceStatus === "Active"
                                              ? "Paused"
                                              : "Active",
                                          );
                                        }}
                                        className={cn(
                                          "w-9 h-5 rounded-full relative cursor-pointer border transition-all duration-300",
                                          sequenceStatus === "Active"
                                            ? "bg-emerald-500 border-emerald-600"
                                            : "bg-muted/20 border-border/30 hover:border-primary/20",
                                        )}
                                      >
                                        <div
                                          className={cn(
                                            "absolute top-0.5 w-3.5 h-3.5 bg-white rounded-full shadow-sm ring-1 ring-black/5 transition-all duration-300",
                                            sequenceStatus === "Active"
                                              ? "left-[1.25rem]"
                                              : "left-0.5",
                                          )}
                                        />
                                      </div>
                                      <div className="h-10 w-10 rounded-[14px] bg-primary/[0.03] flex items-center justify-center text-primary/60 group-hover:scale-105 transition-all border border-primary/5">
                                        <Mail className="w-5 h-5" />
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <h4 className="font-black text-base text-foreground tracking-tight">
                                        {`Step ${index + 1}: Automatic email`}
                                      </h4>

                                    </div>
                                  </div>
                                  <div className="flex items-center gap-5">
                                    <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-muted/10 border border-border/30 opacity-80 group/timing hover:opacity-100 transition-opacity">
                                      <Clock className="w-3.5 h-3.5 text-muted-foreground/60" />
                                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                        {step.delay === 0
                                          ? "Immediately"
                                          : `In ${step.delay || 30} ${step.delayUnit || "minutes"}`}
                                      </span>
                                      <Info className="w-3 h-3 text-muted-foreground/20" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground/20 hover:text-foreground hover:bg-muted/10 transition-all rounded-lg"
                                      >
                                        <MoreHorizontal className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground/20 hover:text-foreground hover:bg-muted/10 transition-all rounded-lg"
                                      >
                                        <ChevronDown
                                          className={cn(
                                            "w-4 h-4 transition-transform duration-500",
                                            isStepExpanded && "rotate-180",
                                          )}
                                        />
                                      </Button>
                                    </div>
                                  </div>
                                </div>

                                {/* Card Body */}
                                {isStepExpanded && (
                                  <div className="p-0 animate-in fade-in slide-in-from-top-4 duration-500">
                                    {/* Sub-tabs & Controls */}
                                    <div className="px-8 py-0 border-b border-border/5 flex items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-10 h-14">
                                      <div className="flex items-center gap-8 h-full">


                                      </div>
                                      <div className="flex items-center gap-4">
                                        <div className="flex bg-muted/20 p-1 rounded-[14px] border border-border/30">
                                          <button
                                            onClick={() =>
                                              setEditorMode("standard")
                                            }
                                            className={cn(
                                              "h-7 px-4 rounded-[10px] text-[9px] font-black transition-all flex items-center gap-1.5",
                                              editorMode === "standard"
                                                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                                : "bg-transparent text-muted-foreground/40 hover:text-foreground",
                                            )}
                                          >
                                            <Pen className="w-3 h-3" /> Standard
                                          </button>
                                          <button
                                            onClick={() =>
                                              setEditorMode("prompt")
                                            }
                                            className={cn(
                                              "h-7 px-4 rounded-[10px] text-[9px] font-black transition-all flex items-center gap-1.5",
                                              editorMode === "prompt"
                                                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                                : "bg-transparent text-muted-foreground/40 hover:text-foreground",
                                            )}
                                          >
                                            <Sparkles className="w-3 h-3 fill-current" />{" "}
                                            Prompt
                                          </button>
                                        </div>
                                        {/* Check email dropdown - Hidden */}
                                        {false && (
                                          <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                              <Button
                                                variant="outline"
                                                className="h-8 px-4 rounded-xl text-[9px] font-black border-border/50 shadow-sm bg-white hover:bg-muted/5 transition-all gap-2 group"
                                              >
                                                Check email{" "}
                                                <ChevronDown className="w-3 h-3 text-muted-foreground/40 group-data-[state=open]:rotate-180 transition-transform" />
                                              </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                              align="end"
                                              className="w-[180px] p-2 rounded-xl border-border/40 shadow-xl"
                                            >
                                              <DropdownMenuItem
                                                className="rounded-lg h-9 gap-2 text-[9px] font-bold cursor-pointer"
                                                onClick={() => handleSendTestEmail(index)}
                                              >
                                                <Send className="w-3.5 h-3.5 text-primary" />{" "}
                                                Send me a test mail
                                              </DropdownMenuItem>
                                              {/* Check spam score - Hidden */}
                                              {false && (
                                                <DropdownMenuItem
                                                  className="rounded-lg h-9 gap-2 text-[9px] font-bold cursor-pointer"
                                                  onClick={() => handleCheckSpamScore(index)}
                                                >
                                                  <Scissors className="w-3.5 h-3.5 text-muted-foreground" />{" "}
                                                  Check spam score
                                                </DropdownMenuItem>
                                              )}
                                            </DropdownMenuContent>
                                          </DropdownMenu>
                                        )}
                                        {/* Eye and Settings buttons - Hidden */}
                                        {false && (
                                          <div className="flex items-center bg-muted/20 rounded-xl p-0.5 border border-border/30">
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-7 w-7 rounded-lg text-muted-foreground/30 hover:text-foreground transition-colors"
                                            >
                                              <Eye className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-7 w-7 rounded-lg text-muted-foreground/30 hover:text-foreground transition-colors"
                                            >
                                              <Settings2 className="w-3.5 h-3.5" />
                                            </Button>
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    {/* Step Editor Grid */}
                                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] divide-x divide-border/10 min-h-[650px] bg-white">
                                      {/* Left: Configuration / Email Composer */}
                                      <div className="p-5 flex flex-col gap-6">
                                        {editorMode === "standard" ? (
                                          <>
                                            <div className="grid grid-cols-[1fr_160px] gap-4">
                                              <div className="space-y-2">
                                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">
                                                  Subject
                                                </label>
                                                <Input
                                                  placeholder="Enter email subject"
                                                  className="h-10 px-4 rounded-xl text-[10px] font-medium border-border/40 bg-muted/5 focus:bg-white transition-all shadow-sm"
                                                  value={step.subject || ""}
                                                  onChange={(e) =>
                                                    handleUpdateStep(
                                                      index,
                                                      "subject",
                                                      e.target.value,
                                                    )
                                                  }
                                                />
                                              </div>
                                              <div className="space-y-2">
                                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">
                                                  Type
                                                </label>
                                                <Select
                                                  value={step.emailType || "new"}
                                                  onValueChange={(val) =>
                                                    handleUpdateStep(
                                                      index,
                                                      "emailType",
                                                      val,
                                                    )
                                                  }
                                                >
                                                  <SelectTrigger className="h-10 rounded-xl text-[10px] font-medium border-border/40 bg-muted/5 focus:bg-white transition-all shadow-sm">
                                                    <SelectValue placeholder="New thread" />
                                                  </SelectTrigger>
                                                  <SelectContent className="rounded-xl border-border/40 shadow-2xl">
                                                    <SelectItem value="new">
                                                      New thread
                                                    </SelectItem>
                                                    <SelectItem value="reply">
                                                      Reply to previous
                                                    </SelectItem>
                                                  </SelectContent>
                                                </Select>
                                              </div>
                                            </div>

                                            <div className="flex-1 flex flex-col bg-muted/5 border border-border/40 rounded-3xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/5 focus-within:border-primary/20 transition-all border-dashed">
                                              <textarea
                                                className="w-full flex-1 p-6 bg-transparent outline-none resize-none font-medium text-xs leading-relaxed placeholder:text-muted-foreground/20 text-foreground"
                                                placeholder="Enter email body"
                                                value={step.body || ""}
                                                onChange={(e) =>
                                                  handleUpdateStep(
                                                    index,
                                                    "body",
                                                    e.target.value,
                                                  )
                                                }
                                              />

                                              <div className="p-4 space-y-4 bg-white/50 border-t border-border/10">
                                                {/* Personalize with AI section - Hidden */}
                                                {false && (
                                                  <div className="space-y-2.5">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 ml-1">
                                                      Personalize with AI
                                                    </span>
                                                    <div className="flex gap-2">
                                                      {[
                                                        "Email body",
                                                        "Opener",
                                                        "P.S. Line",
                                                      ].map((tag) => (
                                                        <Badge
                                                          key={tag}
                                                          variant="outline"
                                                          className="h-7 px-3 rounded-lg border-border/40 bg-white text-[10px] font-bold text-muted-foreground hover:border-primary/40 hover:text-primary cursor-pointer transition-all shadow-sm"
                                                        >
                                                          {tag}
                                                        </Badge>
                                                      ))}
                                                    </div>
                                                  </div>
                                                )}

                                                <div className="h-12 flex items-center bg-white border border-border/30 rounded-2xl px-2 shadow-sm w-fit">
                                                  <div className="flex items-center gap-1">
                                                    <Button
                                                      className="h-8 px-4 rounded-xl bg-primary text-white font-black text-[10px] gap-2 shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                                                      onClick={() => handleWriteWithAI(index)}
                                                      disabled={step.isGenerating}
                                                    >
                                                      <Sparkles className="w-3.5 h-3.5" />{" "}
                                                      {step.isGenerating ? "Generating..." : "Write with AI"}
                                                    </Button>
                                                    {/* Toolbar buttons - Hidden */}
                                                    {false && (
                                                      <>
                                                        <div className="w-px h-5 bg-border/20 mx-1" />
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <Type className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <Link2 className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <ImageIcon className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <Paperclip className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <Code2 className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <FileText className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <Bot className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <Braces className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <Scissors className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-8 w-8 text-muted-foreground/40 hover:text-foreground"
                                                        >
                                                          <Calendar className="w-4 h-4" />
                                                        </Button>
                                                      </>
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          </>
                                        ) : (
                                          <div className="flex-1 flex flex-col space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                            <div className="grid grid-cols-2 gap-4">
                                              <div className="space-y-2">
                                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">
                                                  Subject
                                                </label>
                                                <Input
                                                  placeholder="Enter email subject"
                                                  className="h-10 px-4 rounded-xl text-[10px] font-bold border-border/40 bg-muted/5 focus:bg-white transition-all shadow-sm"
                                                  value={step.subject || ""}
                                                  onChange={(e) =>
                                                    handleUpdateStep(
                                                      index,
                                                      "subject",
                                                      e.target.value,
                                                    )
                                                  }
                                                />
                                              </div>
                                              <div className="space-y-2">
                                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">
                                                  Type
                                                </label>
                                                <Select
                                                  value={step.emailType || "new"}
                                                  onValueChange={(val) =>
                                                    handleUpdateStep(
                                                      index,
                                                      "emailType",
                                                      val,
                                                    )
                                                  }
                                                >
                                                  <SelectTrigger className="h-10 rounded-xl text-[10px] font-bold border-border/40 bg-muted/5 focus:bg-white transition-all shadow-sm">
                                                    <SelectValue placeholder="New thread" />
                                                  </SelectTrigger>
                                                  <SelectContent className="rounded-2xl border-border/40 shadow-2xl">
                                                    <SelectItem value="new">
                                                      New thread
                                                    </SelectItem>
                                                    <SelectItem value="reply">
                                                      Reply to previous
                                                    </SelectItem>
                                                  </SelectContent>
                                                </Select>
                                              </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                              <div className="space-y-2 min-w-0">
                                                <div className="flex items-center justify-between ml-1">
                                                  {/* <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                                                    Select model
                                                  </label>
                                                  <Badge
                                                    variant="outline"
                                                    className="text-[8px] font-black h-4 px-1.5 bg-amber-500/10 text-amber-600 border-amber-500/20 rounded-md shrink-0"
                                                  >
                                                    Claude 4.5
                                                  </Badge> */}
                                                </div>
                                                {/* <Select defaultValue="claude">
                                                  <SelectTrigger className="h-10 rounded-xl text-[10px] font-bold border-border/40 bg-muted/5 focus:bg-white transition-all shadow-sm w-full overflow-hidden">
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                      <div className="w-5 h-5 bg-primary/10 rounded-lg flex items-center justify-center text-[9px] font-black text-primary border border-primary/10 shrink-0">
                                                        AI
                                                      </div>
                                                      <div className="truncate">
                                                        <SelectValue placeholder="Anthropic Claude Haiku 4.5" />
                                                      </div>
                                                    </div>
                                                  </SelectTrigger>
                                                  <SelectContent className="rounded-2xl border-border/40 shadow-2xl">
                                                    <SelectItem value="claude">
                                                      Anthropic Claude Haiku 4.5
                                                    </SelectItem>
                                                    <SelectItem value="gpt4">
                                                      GPT-4o (Default)
                                                    </SelectItem>
                                                  </SelectContent>
                                                </Select> */}
                                              </div>
                                              {false && (
                                                <div className="space-y-2 min-w-0">
                                                  <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">
                                                    Prompt template
                                                  </label>
                                                  <Select>
                                                    <SelectTrigger className="h-10 rounded-xl text-[10px] font-bold border-border/40 bg-muted/5 focus:bg-white transition-all shadow-sm w-full overflow-hidden">
                                                      <div className="truncate">
                                                        <SelectValue placeholder="Select a prompt template" />
                                                      </div>
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-2xl border-border/40 shadow-2xl">
                                                      <SelectItem value="1">
                                                        Introductory Outreach
                                                      </SelectItem>
                                                      <SelectItem value="2">
                                                        Case Study Pitch
                                                      </SelectItem>
                                                    </SelectContent>
                                                  </Select>
                                                </div>
                                              )}
                                            </div>

                                            <div className="flex-1 flex flex-col space-y-2">
                                              <label className="text-[8px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 ml-1">
                                                User prompt
                                                <span className="text-red-500/60 animate-pulse">
                                                  *
                                                </span>
                                                {step.isGenerating && (
                                                  <span className="text-muted-foreground font-normal ml-2 animate-pulse">
                                                    Generating...
                                                  </span>
                                                )}
                                              </label>
                                              <div className="flex-1 border border-border/40 rounded-[20px] p-5 bg-muted/5 focus-within:bg-white focus-within:ring-8 focus-within:ring-primary/5 focus-within:border-primary/20 transition-all shadow-inner relative group/textarea flex flex-col">
                                                <textarea
                                                  className="flex-1 w-full bg-transparent outline-none resize-none font-bold text-xs leading-relaxed placeholder:text-muted-foreground/20 text-foreground/80"
                                                  placeholder="Enter email prompt"
                                                  value={step.prompt || ""}
                                                  onChange={(e) =>
                                                    handleUpdateStep(
                                                      index,
                                                      "prompt",
                                                      e.target.value,
                                                    )
                                                  }
                                                  disabled={step.isGenerating}
                                                  onKeyDown={(e) => {
                                                    if (
                                                      e.key === "Enter" &&
                                                      (e.metaKey || e.ctrlKey)
                                                    ) {
                                                      handleGenerateFromPrompt(
                                                        index,
                                                        step.prompt,
                                                      );
                                                    }
                                                  }}
                                                />
                                                <div className="flex items-center justify-end pt-4 mt-auto">
                                                  <Button
                                                    className="h-9 px-6 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs shadow-md transition-all active:scale-95"
                                                    onClick={() =>
                                                      handleGenerateFromPrompt(
                                                        index,
                                                        step.prompt,
                                                      )
                                                    }
                                                    disabled={
                                                      step.isGenerating ||
                                                      !step.prompt
                                                    }
                                                  >
                                                    {step.isGenerating ? (
                                                      <>
                                                        <RotateCw className="w-3.5 h-3.5 mr-2 animate-spin" />{" "}
                                                        Generating...
                                                      </>
                                                    ) : (
                                                      <>
                                                        <Sparkles className="w-3.5 h-3.5 mr-2 fill-current" />{" "}
                                                        Generate Email
                                                      </>
                                                    )}
                                                  </Button>
                                                </div>
                                              </div>
                                            </div>

                                            {/* System prompt (optional) - Hidden */}
                                            {false && (
                                              <Accordion
                                                type="single"
                                                collapsible
                                                className="w-full border border-border/40 rounded-xl bg-muted/5 overflow-hidden"
                                              >
                                                <AccordionItem
                                                  value="system-prompt"
                                                  className="border-none"
                                                >
                                                  <AccordionTrigger className="px-4 py-3 hover:bg-muted/10 text-xs font-bold text-foreground [&[data-state=open]>svg]:rotate-180">
                                                    System prompt (optional)
                                                  </AccordionTrigger>
                                                  <AccordionContent className="px-4 pb-4 pt-0">
                                                    <textarea
                                                      className="w-full min-h-[100px] bg-transparent outline-none resize-none font-medium text-xs leading-relaxed placeholder:text-muted-foreground/20 text-foreground/80 border-t border-dashed border-border/40 pt-4 mt-2"
                                                      placeholder="Enter system prompt..."
                                                      value={
                                                        step.systemPrompt || ""
                                                      }
                                                      onChange={(e) =>
                                                        handleUpdateStep(
                                                          index,
                                                          "systemPrompt",
                                                          e.target.value,
                                                        )
                                                      }
                                                    />
                                                  </AccordionContent>
                                                </AccordionItem>
                                              </Accordion>
                                            )}

                                            {/* Fallback option - Hidden */}
                                            {false && (
                                              <div className="border border-border/40 rounded-2xl p-4 bg-muted/5 space-y-3">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">
                                                  Fallback option
                                                </label>
                                                <RadioGroup
                                                  defaultValue="failed"
                                                  className="flex items-center gap-6"
                                                >
                                                  <div className="flex items-center space-x-2">
                                                    <RadioGroupItem
                                                      value="failed"
                                                      id="r1"
                                                      className="border-border/40 text-primary w-4 h-4"
                                                    />
                                                    <Label
                                                      htmlFor="r1"
                                                      className="text-[10px] font-bold text-foreground cursor-pointer hover:text-primary transition-colors"
                                                    >
                                                      Mark as failed
                                                    </Label>
                                                  </div>
                                                  <div className="flex items-center space-x-2">
                                                    <RadioGroupItem
                                                      value="template"
                                                      id="r2"
                                                      className="border-border/40 text-primary w-4 h-4"
                                                    />
                                                    <Label
                                                      htmlFor="r2"
                                                      className="text-[10px] font-bold text-foreground cursor-pointer hover:text-primary transition-colors"
                                                    >
                                                      Use email template
                                                    </Label>
                                                  </div>
                                                  <div className="flex items-center space-x-2">
                                                    <RadioGroupItem
                                                      value="ignore"
                                                      id="r3"
                                                      className="border-border/40 text-primary w-4 h-4"
                                                    />
                                                    <Label
                                                      htmlFor="r3"
                                                      className="text-[10px] font-bold text-foreground cursor-pointer hover:text-primary transition-colors"
                                                    >
                                                      Ignore missing variables
                                                    </Label>
                                                  </div>
                                                </RadioGroup>
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </div>

                                      {/* Right: Live Preview Panel */}
                                      <div className="bg-muted/5 flex flex-col min-h-0 max-h-[650px] relative">
                                        <div className="p-5 space-y-8 flex-1 flex flex-col min-h-0 overflow-hidden">
                                          <div className="space-y-4">
                                            <h3 className="text-xs font-black text-foreground tracking-tight">
                                              Generate preview for contact
                                            </h3>

                                            <div className="flex flex-col gap-4">
                                              {/* Select a list dropdown - Hidden */}
                                              {false && (
                                                <div className="space-y-2">
                                                  <Select>
                                                    <SelectTrigger className="h-10 rounded-xl text-[10px] font-bold border-border/40 bg-white shadow-sm">
                                                      <SelectValue placeholder="Select a list (optional)" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-xl border-border/40 shadow-xl">
                                                      <SelectItem value="1">
                                                        Main Influencer List
                                                      </SelectItem>
                                                      <SelectItem value="2">
                                                        Fashion Bloggers
                                                      </SelectItem>
                                                    </SelectContent>
                                                  </Select>
                                                </div>
                                              )}

                                              <div className="flex items-center gap-3">
                                                <div className="flex-1">
                                                  <Select
                                                    value={selectedContactId}
                                                    onValueChange={setSelectedContactId}
                                                  >
                                                    <SelectTrigger className="h-10 rounded-xl text-[10px] font-bold border-border/40 bg-white shadow-sm">
                                                      <div className="flex items-center gap-2">
                                                        {selectedContactId && leads.find(l => String(l.id) === selectedContactId) ? (
                                                          <>
                                                            <div className="w-5 h-5 rounded-full bg-muted/20 flex items-center justify-center text-[9px] font-bold text-muted-foreground">
                                                              {leads.find(l => String(l.id) === selectedContactId)?.name?.charAt(0).toUpperCase() || '?'}
                                                            </div>
                                                            <SelectValue />
                                                          </>
                                                        ) : (
                                                          <SelectValue placeholder={leads.length > 0 ? "Select a contact" : "No contacts added yet"} />
                                                        )}
                                                      </div>
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-xl border-border/40 shadow-xl">
                                                      {isLoadingLeads ? (
                                                        <SelectItem value="loading" disabled>
                                                          Loading contacts...
                                                        </SelectItem>
                                                      ) : leads.length > 0 ? (
                                                        leads.map((lead) => (
                                                          <SelectItem key={lead.id} value={String(lead.id)}>
                                                            {lead.name}
                                                          </SelectItem>
                                                        ))
                                                      ) : (
                                                        <SelectItem value="no-contacts" disabled>
                                                          No contacts in this sequence
                                                        </SelectItem>
                                                      )}
                                                    </SelectContent>
                                                  </Select>
                                                </div>
                                                {/* Refresh and device preview buttons - Hidden */}
                                                {false && (
                                                  <>
                                                    <Button
                                                      variant="outline"
                                                      size="icon"
                                                      className="h-10 w-10 shrink-0 rounded-xl border-border/40 bg-white shadow-sm hover:bg-muted/5 group"
                                                    >
                                                      <RotateCw className="w-4 h-4 text-muted-foreground group-hover:rotate-180 transition-transform duration-500" />
                                                    </Button>
                                                    <div className="flex bg-white p-1 rounded-xl border border-border/30 shadow-sm h-10 items-center">
                                                      <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 rounded-lg bg-muted/10 text-foreground border border-black/5 shadow-inner"
                                                      >
                                                        <Monitor className="w-4 h-4" />
                                                      </Button>
                                                      <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 rounded-lg text-muted-foreground/40 hover:text-foreground transition-all"
                                                      >
                                                        <Smartphone className="w-4 h-4" />
                                                      </Button>
                                                    </div>
                                                  </>
                                                )}
                                              </div>
                                            </div>
                                          </div>

                                          <div className="flex-1 min-h-0 bg-white border border-border/30 rounded-2xl p-6 space-y-6 shadow-sm overflow-hidden flex flex-col mx-5 mb-5">
                                            <div className="space-y-4 shrink-0">
                                              <div className="flex items-center gap-2 text-xs">
                                                <span className="font-bold text-muted-foreground">
                                                  To:
                                                </span>
                                                <span className="font-bold text-foreground">
                                                  {(() => {
                                                    const selectedLead = selectedContactId
                                                      ? leads.find(l => String(l.id) === String(selectedContactId))
                                                      : undefined;

                                                    return selectedLead ? (
                                                      <>
                                                        {selectedLead.name}
                                                        {' <'}
                                                        {selectedLead.email}
                                                        {'>'}
                                                      </>
                                                    ) : (
                                                      'Select a contact to preview'
                                                    );
                                                  })()}
                                                </span>
                                              </div>
                                              <div className="flex items-center gap-2 text-xs border-b border-border/10 pb-4">
                                                <span className="font-bold text-muted-foreground">
                                                  Subject:
                                                </span>
                                                <span className="font-bold text-foreground">
                                                  {(() => {
                                                    const selectedLead = selectedContactId
                                                      ? leads.find(l => String(l.id) === String(selectedContactId))
                                                      : undefined;

                                                    if (!selectedLead) return step.subject;

                                                    const firstName = selectedLead.name.split(' ')[0];
                                                    // Replace various placeholder formats with actual name
                                                    const senderName = user?.full_name || "CreatorPulse Team";
                                                    const brandName = user?.brand?.name || "Our Brand";

                                                    return (step.subject || "")
                                                      .replace(/\[\s*First Name\s*\]/gi, firstName)
                                                      .replace(/\{\{\s*(first_name|recipient)\s*\}\}/gi, firstName)
                                                      .replace(/\{\{\s*(sender|your_name)\s*\}\}/gi, senderName)
                                                      .replace(/\[\s*Your Name\s*\]/gi, senderName)
                                                      .replace(/\{\{\s*your_brand\s*\}\}/gi, brandName)
                                                      .replace(/\[\s*Your Brand\s*\]/gi, brandName);
                                                  })()}
                                                </span>
                                              </div>
                                            </div>
                                            {step.body ? (
                                              <div className="flex-1 min-h-0 whitespace-pre-wrap text-sm text-foreground/80 font-medium leading-relaxed overflow-y-auto">
                                                {(() => {
                                                  const selectedLead = selectedContactId
                                                    ? leads.find(l => String(l.id) === String(selectedContactId))
                                                    : undefined;

                                                  if (!selectedLead) return step.body;

                                                  const firstName = selectedLead.name.split(' ')[0];
                                                  // Replace various placeholder formats with actual name
                                                  const senderName = user?.full_name || "CreatorPulse Team";
                                                  const brandName = user?.brand?.name || "Our Brand";

                                                  return (step.body || "")
                                                    .replace(/\[\s*First Name\s*\]/gi, firstName)
                                                    .replace(/\{\{\s*(first_name|recipient)\s*\}\}/gi, firstName)
                                                    .replace(/\{\{\s*(sender|your_name)\s*\}\}/gi, senderName)
                                                    .replace(/\[\s*Your Name\s*\]/gi, senderName)
                                                    .replace(/\{\{\s*your_brand\s*\}\}/gi, brandName)
                                                    .replace(/\[\s*Your Brand\s*\]/gi, brandName);
                                                })()}
                                              </div>
                                            ) : (
                                              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-10 opacity-40">
                                                <p className="text-xs font-bold text-muted-foreground leading-relaxed max-w-[200px]">
                                                  Please enter a prompt to view
                                                  the email preview.
                                                </p>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </React.Fragment>
                        ))}
                        {/* Bottom Connector & Add Step */}
                        <div className="flex flex-col items-center">
                          <div className="h-12 w-px bg-border/60" />
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                className="h-10 px-6 rounded-xl font-black text-xs border-2 border-border/60 hover:border-primary/40 hover:bg-primary/5 shadow-sm transition-all group"
                              >
                                <Plus className="w-3.5 h-3.5 mr-2 text-primary transition-transform group-hover:rotate-90" />
                                Add a step
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="center"
                              className="w-[240px] p-2 rounded-2xl border-border/40 shadow-xl"
                            >
                              <DropdownMenuItem
                                onClick={() => handleAddStep("automatic_email")}
                                className="rounded-xl h-10 gap-3 cursor-pointer"
                              >
                                <Mail className="w-4 h-4 text-primary" />
                                <span className="text-xs font-bold">
                                  Automatic email
                                </span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleAddStep("manual_email")}
                                className="rounded-xl h-10 gap-3 cursor-pointer"
                              >
                                <Pen className="w-4 h-4 text-muted-foreground" />
                                <span className="text-xs font-bold">
                                  Manual email
                                </span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                disabled
                                className="rounded-xl h-10 gap-3 cursor-not-allowed opacity-60 hover:bg-transparent"
                              >
                                <MessageSquare className="w-4 h-4 text-green-600" />
                                <span className="text-xs font-bold">
                                  WhatsApp message
                                </span>
                                <Badge
                                  variant="outline"
                                  className="ml-auto text-[8px] font-black px-1.5 h-4 border-primary/20 text-primary uppercase tracking-tighter shrink-0"
                                >
                                  Coming Soon
                                </Badge>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            {/* CONTACTS TAB */}
            <TabsContent
              value="contacts"
              className="mt-0 h-full flex flex-col outline-none"
            >
              <div className="p-8">
                {/* Secondary Navigation / Stats */}
                <div className="border border-border/60 rounded-2xl bg-background/50 overflow-hidden shadow-sm">
                  <div className="flex items-center justify-between p-4 border-b border-border/20">
                    <div className="flex items-center gap-3">
                      {/* <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 text-xs font-bold border-border/60 rounded-lg shadow-sm"
                      >
                        <Filter className="w-3.5 h-3.5" />
                       
                      </Button> */}
                    </div>
                    <ScrollArea className="flex-1 w-full whitespace-nowrap px-4">
                      <div className="flex items-center w-max">
                        {[
                          { label: "Total", value: "Total", count: leads.length },
                          {
                            label: "Cold",
                            value: "Cold",
                            count: leads.filter((l) => l.stage === "Cold")
                              .length,
                          },
                          {
                            label: "Replied",
                            value: "Replied",
                            count: leads.filter((l) => l.stage === "Replied")
                              .length,
                          },
                        ].map((stat) => (
                          <button
                            key={stat.value}
                            onClick={() => setActiveContactFilter(stat.value)}
                            className={cn(
                              "px-5 py-2 transition-all hover:bg-muted/50 relative",
                              activeContactFilter === stat.value
                                ? "text-primary font-bold"
                                : "text-muted-foreground font-medium hover:text-foreground",
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] uppercase tracking-widest">
                                {stat.label}
                              </span>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "px-1.5 py-0 rounded-md text-[10px] border-none font-black",
                                  activeContactFilter === stat.value
                                    ? "bg-primary/10 text-primary"
                                    : "bg-muted text-muted-foreground opacity-60",
                                )}
                              >
                                {stat.count}
                              </Badge>
                            </div>
                            {activeContactFilter === stat.value && (
                              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                            )}
                          </button>
                        ))}
                      </div>
                      <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                  </div>

                  {/* Actions Toolbar */}
                  <div className="p-4 bg-muted/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Batch actions hidden for now */}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                        <input
                          type="text"
                          placeholder="Search contacts..."
                          className="h-10 pl-10 pr-4 rounded-xl border border-border/60 bg-white text-sm font-bold w-[300px] outline-none focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-muted-foreground/30"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Table Content */}
                  <div className="bg-white">
                    <div className="grid grid-cols-[auto_1fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 border-b border-border/20 bg-muted/5 items-center">
                      <Checkbox
                        checked={selectedLeadIds.length === filteredLeads.length && filteredLeads.length > 0}
                        onCheckedChange={selectAllLeads}
                        className="w-5 h-5 border-2 border-border/40 rounded shadow-xs data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                        Contact
                      </div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                        Stage
                      </div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                        Last Activity
                      </div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                        Platform
                      </div>
                      <div className="w-8" />
                    </div>
                    <div className="divide-y divide-border/10">
                      {isLoadingLeads ? (
                        <div className="p-8 text-center text-muted-foreground font-bold text-xs uppercase tracking-widest animate-pulse">
                          Syncing contacts...
                        </div>
                      ) : filteredLeads.length === 0 ? (
                        <div className="p-16 text-center">
                          {activeContactFilter === "Total" ? (
                            <>
                              <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-6 border border-primary/10">
                                <UserPlus className="w-8 h-8 text-primary/40" />
                              </div>
                              <h3 className="text-base font-black text-foreground mb-1">
                                No contacts added yet
                              </h3>
                              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest max-w-[240px] mx-auto opacity-60">
                                Go to the 'Find Creators' tab to start adding
                                influencers to this campaign.
                              </p>
                              <Button
                                variant="outline"
                                className="mt-8 h-9 rounded-xl text-[10px] font-black uppercase tracking-widest border-border/60 hover:bg-muted/5 transition-all"
                                onClick={() => onBack()}
                              >
                                Return to Search
                              </Button>
                            </>
                          ) : (
                            <div className="py-8 text-muted-foreground text-sm font-medium">
                              No contacts found in <strong>{activeContactFilter}</strong> stage.
                            </div>
                          )}
                        </div>
                      ) : (
                        filteredLeads.map((contact) => (
                          <div
                            key={contact.id}
                            className={cn(
                              "grid grid-cols-[auto_1fr_1fr_1fr_1fr_auto] gap-4 px-6 py-4 items-center hover:bg-muted/5 transition-all group",
                              selectedLeadIds.includes(contact.id) && "bg-primary/5"
                            )}
                          >
                            <Checkbox
                              checked={selectedLeadIds.includes(contact.id)}
                              onCheckedChange={() => toggleLeadSelection(contact.id)}
                              className="w-5 h-5 border-2 border-border/40 rounded shadow-xs group-hover:border-primary/40 transition-colors cursor-pointer data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                            />
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl border border-border/20 shadow-sm bg-primary/5 flex items-center justify-center text-primary font-black text-sm uppercase flex-shrink-0">
                                {contact.name?.charAt(0) || "C"}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-black text-foreground leading-tight">
                                  {contact.name}
                                </span>
                                <span className="text-[10px] font-bold text-muted-foreground opacity-60">
                                  {contact.email}
                                </span>
                              </div>
                            </div>
                            <div>
                              <Badge
                                className={cn(
                                  "font-black text-[9px] uppercase tracking-tighter px-2 h-5 rounded-full",
                                  contact.stage === "Replied"
                                    ? "bg-emerald-500/10 text-emerald-600"
                                    : contact.stage === "Interested"
                                      ? "bg-blue-500/10 text-blue-600"
                                      : contact.stage === "Approaching"
                                        ? "bg-amber-500/10 text-amber-600"
                                        : contact.stage === "Paused"
                                          ? "bg-orange-500/10 text-orange-600"
                                          : contact.stage === "Stopped"
                                            ? "bg-red-500/10 text-red-600"
                                            : "bg-gray-500/10 text-gray-600",
                                )}
                              >
                                {contact.stage}
                              </Badge>
                            </div>
                            <div className="text-[11px] font-black text-muted-foreground/80">
                              {contact.last_activity}
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-lg bg-muted/40 flex items-center justify-center">
                                {contact.platform
                                  ?.toLowerCase()
                                  .includes("instagram") && (
                                    <span className="text-[10px]">📸</span>
                                  )}
                                {contact.platform
                                  ?.toLowerCase()
                                  .includes("youtube") && (
                                    <span className="text-[10px]">📺</span>
                                  )}
                                {contact.platform
                                  ?.toLowerCase()
                                  .includes("tiktok") && (
                                    <span className="text-[10px]">📱</span>
                                  )}
                              </div>
                              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                {contact.platform || "Web"}
                              </span>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground/40 hover:text-foreground opacity-0 group-hover:opacity-100 transition-all"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-[160px] rounded-xl border-border/40 shadow-xl">
                                <DropdownMenuItem
                                  className="text-red-500 focus:text-red-500 cursor-pointer"
                                  onClick={() => handleRemoveLead(contact.id)}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Remove Contact
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
            {/* ACTIVITY TAB */}
            <TabsContent
              value="activity"
              className="mt-0 py-8 px-8 outline-none"
            >
              <div className="bg-white rounded-[32px] border border-border/60 shadow-xl shadow-black/5 max-w-5xl mx-auto overflow-hidden">
                <div className="p-6 border-b border-border/20 bg-muted/5 flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground/60">
                    Sequence Timeline
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground/40"
                    onClick={loadActivityLogs}
                  >
                    <RotateCw
                      className={cn(
                        "w-4 h-4",
                        isLoadingActivityLogs && "animate-spin",
                      )}
                    />
                  </Button>
                </div>
                <div className="divide-y divide-border/20">
                  {isLoadingActivityLogs ? (
                    <div className="p-16 text-center text-muted-foreground font-bold text-xs uppercase tracking-widest animate-pulse">
                      Loading timeline...
                    </div>
                  ) : activityLogs.length === 0 ? (
                    <div className="p-20 text-center space-y-4">
                      <div className="w-16 h-16 rounded-[24px] bg-primary/5 flex items-center justify-center mx-auto border border-primary/10">
                        <Clock className="w-8 h-8 text-primary/40" />
                      </div>
                      <h3 className="text-xl font-black text-foreground">
                        No activity yet
                      </h3>
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest leading-relaxed opacity-60">
                        All actions like status changes, edits, and lead
                        additions will appear here.
                      </p>
                    </div>
                  ) : (
                    activityLogs.map((activity) => {
                      const {
                        icon: ActivityIcon,
                        color,
                        bg,
                      } = getActivityIcon(activity.action);
                      return (
                        <div
                          key={activity.id}
                          className="p-6 flex gap-6 hover:bg-muted/5 transition-all group"
                        >
                          <div
                            className={cn(
                              "w-12 h-12 rounded-[18px] flex items-center justify-center shrink-0 border border-border/20 transition-all group-hover:scale-110",
                              bg,
                            )}
                          >
                            <ActivityIcon className={cn("w-5 h-5", color)} />
                          </div>
                          <div className="flex-1 space-y-1">
                            <p className="text-sm text-foreground flex items-center gap-2">
                              <span className="font-black text-primary hover:underline cursor-pointer transition-all">
                                {activity.user}
                              </span>
                              <span className="font-medium text-muted-foreground font-bold uppercase tracking-tighter opacity-80">
                                {activity.action}
                              </span>
                            </p>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
                              <Clock className="w-3.5 h-3.5" />
                              <span>
                                {new Date(activity.created_at).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </TabsContent>

            {/* EMAILS TAB */}
            <TabsContent
              value="emails"
              className="mt-0 py-8 px-8 outline-none h-full flex flex-col"
            >
              <div className="flex-1 border border-border/60 rounded-2xl bg-white overflow-hidden shadow-sm flex flex-col">
                <div className="p-4 border-b border-border/20 bg-muted/5 flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground/60">
                    Sent Emails
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground/40"
                    onClick={loadEmailLogs}
                  >
                    <RotateCw
                      className={cn(
                        "w-4 h-4",
                        isLoadingEmailLogs && "animate-spin",
                      )}
                    />
                  </Button>
                </div>
                <ScrollArea className="flex-1">
                  <div className="divide-y divide-border/10">
                    {isLoadingEmailLogs ? (
                      <div className="p-8 text-center">
                        <RotateCw className="w-6 h-6 animate-spin mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm font-medium text-muted-foreground">
                          Loading email history...
                        </p>
                      </div>
                    ) : emailLogs.length === 0 ? (
                      <div className="p-20 text-center max-w-md mx-auto space-y-4">
                        <div className="w-16 h-16 rounded-[24px] bg-primary/5 flex items-center justify-center mx-auto border border-primary/10">
                          <Mail className="w-8 h-8 text-primary/40" />
                        </div>
                        <h3 className="text-xl font-black text-foreground">
                          No emails sent yet
                        </h3>
                        <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest leading-relaxed opacity-60">
                          Once you start your campaign, all sent outreach and
                          follow-up emails will appear here in real-time.
                        </p>
                      </div>
                    ) : (
                      emailLogs.map((log) => {
                        const isOutbound = log.direction === "outbound";
                        const contactEmail = isOutbound
                          ? log.recipient_email
                          : log.sender_email;
                        const lead = leads.find((l) => l.email === contactEmail);
                        const displayName = lead?.name || contactEmail;

                        return (
                          <div
                            key={log.id}
                            className={cn(
                              "p-6 transition-all group border-l-4",
                              isOutbound
                                ? "bg-white border-transparent hover:border-primary/40"
                                : "bg-emerald-50/30 border-emerald-500 hover:bg-emerald-50/50",
                            )}
                          >
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div className="flex items-center gap-3">
                                <div
                                  className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center font-black border",
                                    isOutbound
                                      ? "bg-primary/5 text-primary border-primary/10"
                                      : "bg-emerald-500 text-white border-emerald-600 shadow-lg shadow-emerald-500/20",
                                  )}
                                >
                                  {displayName[0]?.toUpperCase()}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-black text-foreground">
                                      {isOutbound
                                        ? `To: ${displayName}`
                                        : `From: ${displayName}`}
                                    </h4>
                                    {!isOutbound && (
                                      <Badge className="bg-emerald-500 text-[8px] h-4 font-black uppercase tracking-tighter">
                                        Reply Received
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest">
                                    {contactEmail}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  {new Date(log.timestamp).toLocaleString()}
                                </div>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "h-5 px-2 text-[9px] font-black uppercase tracking-tighter",
                                    isOutbound
                                      ? "bg-blue-500/5 text-blue-600 border-blue-500/20"
                                      : "bg-emerald-500/5 text-emerald-600 border-emerald-500/20",
                                  )}
                                >
                                  {isOutbound ? "SENT" : "RECEIVED"}
                                </Badge>
                              </div>
                            </div>
                            <div className="ml-13 space-y-2">
                              <div className="text-xs font-black text-foreground flex items-center gap-2">
                                <span className="text-muted-foreground/40">
                                  Subject:
                                </span>
                                {log.subject}
                              </div>
                              <div
                                className={cn(
                                  "p-4 rounded-xl text-xs font-medium leading-relaxed whitespace-pre-wrap border transition-all",
                                  isOutbound
                                    ? "bg-muted/30 text-foreground/70 border-border/10 group-hover:bg-white group-hover:shadow-sm"
                                    : "bg-white text-foreground border-emerald-100 shadow-sm",
                                )}
                              >
                                {log.body}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>



            {/* SETTINGS TAB */}
            <TabsContent
              value="settings"
              className="mt-0 py-8 px-8 outline-none h-full overflow-y-auto"
            >
              <div className="max-w-2xl mx-auto space-y-8 pb-20">
                {/* General Settings */}
                <div className="p-6 rounded-xl bg-card/50 border-none shadow-sm space-y-6">
                  <div className="flex items-center gap-4 border-b border-border/40 pb-4">
                    <div className="w-10 h-10 rounded-[14px] bg-primary/10 flex items-center justify-center border border-primary/20">
                      <Settings2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-foreground">
                        Sequence Settings
                      </h3>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        Configure general preferences
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">
                        Sequence Name
                      </Label>
                      <Input
                        value={sequenceName}
                        onChange={(e) => setSequenceName(e.target.value)}
                        className="font-bold"
                        placeholder="e.g. Q1 Outreach Campaign"
                      />
                      <p className="text-[10px] text-muted-foreground font-medium">
                        Used to identify this sequence in your dashboard.
                      </p>
                    </div>

                    <div className="space-y-2 pt-2">
                      <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">
                        Status
                      </Label>
                      <div className="flex items-center justify-between p-4 rounded-xl border border-border/40 bg-muted/5">
                        <div className="space-y-0.5">
                          <span className="text-sm font-bold block">
                            Active Campaign
                          </span>
                          <span className="text-[10px] text-muted-foreground block">
                            Sequence will automatically send emails to enrolled contacts
                          </span>
                        </div>
                        <Switch
                          checked={sequenceStatus === "Active"}
                          onCheckedChange={handleToggleStatus}
                          className="data-[state=checked]:bg-primary"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-border/40">
                    <Button
                      onClick={handleSaveChanges}
                      disabled={isUpdating}
                      className="bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20 px-6 rounded-xl"
                    >
                      {isUpdating ? (
                        <>
                          <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Changes"
                      )}
                    </Button>
                  </div>
                </div>

                {/* Scheduling Settings */}
                <div className="p-6 rounded-xl bg-card/50 border-none shadow-sm space-y-6">
                  <div className="flex items-center gap-4 border-b border-border/40 pb-4">
                    <div className="w-10 h-10 rounded-[14px] bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                      <Clock className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-foreground">
                        Scheduling
                      </h3>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        Control when your emails are delivered
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* Timezone */}
                    <div className="space-y-3">
                      <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">
                        Time Zone
                      </Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger className="h-11 border-border/40 focus:ring-primary/20 rounded-xl bg-muted/5 text-sm font-bold">
                          <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-muted-foreground" />
                            <SelectValue placeholder="Select Time Zone" />
                          </div>
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-border/50 bg-popover/95 backdrop-blur-xl shrink-0">
                          {Object.keys(TIMEZONE_DATA).map(tz => (
                            <SelectItem key={tz} value={tz}>
                              <div className="flex items-center justify-between w-full min-w-[200px]">
                                <span className="font-bold">{tz}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Active Days */}
                    <div className="space-y-3">
                      <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">
                        Sending Days
                      </Label>
                      <div className="flex justify-between gap-2">
                        {DAYS.map((day, idx) => (
                          <button
                            key={day}
                            onClick={() => {
                              if (sendDays.includes(idx)) {
                                setSendDays(sendDays.filter(d => d !== idx));
                              } else {
                                setSendDays([...sendDays, idx].sort());
                              }
                            }}
                            className={cn(
                              "flex-1 h-12 rounded-xl text-[11px] font-black transition-all border flex flex-col items-center justify-center gap-1",
                              sendDays.includes(idx)
                                ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                                : "bg-muted/10 text-muted-foreground border-border/30 hover:border-primary/30"
                            )}
                          >
                            <span>{day[0]}</span>
                            <div className={cn(
                              "w-1 h-1 rounded-full",
                              sendDays.includes(idx) ? "bg-primary-foreground" : "bg-transparent"
                            )} />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Delivery Hours */}
                    <div className="space-y-3">
                      <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">
                        Daily Delivery Window
                      </Label>
                      <div className="flex items-center gap-4 p-5 rounded-2xl bg-muted/5 border border-border/30">
                        <div className="flex-1 space-y-1.5">
                          <p className="text-[9px] font-black uppercase text-muted-foreground/60 ml-1">Starts at</p>
                          <Input
                            type="time"
                            value={sendStartTime}
                            onChange={(e) => setSendStartTime(e.target.value)}
                            className="h-10 bg-white border-border/40 rounded-xl text-xs font-black"
                          />
                        </div>
                        <div className="pt-6 text-muted-foreground/20">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <p className="text-[9px] font-black uppercase text-muted-foreground/60 ml-1">Ends at</p>
                          <Input
                            type="time"
                            value={sendEndTime}
                            onChange={(e) => setSendEndTime(e.target.value)}
                            className="h-10 bg-white border-border/40 rounded-xl text-xs font-black"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Additional Rules */}
                    <div className="space-y-4 pt-4 border-t border-border/10">
                      <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/5 border border-border/30">
                        <div className="space-y-0.5">
                          <span className="text-sm font-bold block">Follow Contact's Timezone</span>
                          <span className="text-[10px] text-muted-foreground block">
                            If a contact has a timezone set, we will respect their local business hours.
                          </span>
                        </div>
                        <Switch
                          checked={useContactsTimeZone}
                          onCheckedChange={setUseContactsTimeZone}
                          className="data-[state=checked]:bg-primary"
                        />
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/5 border border-border/30">
                        <div className="space-y-0.5">
                          <span className="text-sm font-bold block">Skip Holidays</span>
                          <span className="text-[10px] text-muted-foreground block">
                            Automatically pause sending during major public holidays.
                          </span>
                        </div>
                        <Switch
                          checked={skipHolidays}
                          onCheckedChange={setSkipHolidays}
                          className="data-[state=checked]:bg-primary"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-border/40">
                    <Button
                      onClick={handleSaveChanges}
                      disabled={isUpdating}
                      className="bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20 px-6 rounded-xl"
                    >
                      {isUpdating ? (
                        <>
                          <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Scheduling"
                      )}
                    </Button>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="p-6 rounded-xl bg-red-50/30 border border-red-100 shadow-sm space-y-6">
                  <div className="flex items-center gap-4 border-b border-red-100 pb-4">
                    <div className="w-10 h-10 rounded-[14px] bg-red-100 flex items-center justify-center border border-red-200">
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-red-900">
                        Danger Zone
                      </h3>
                      <p className="text-xs font-bold text-red-700 uppercase tracking-widest">
                        Irreversible actions
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-card rounded-xl border border-red-100 shadow-sm">
                    <div className="space-y-1">
                      <p className="text-sm font-black text-foreground">
                        Delete this sequence
                      </p>
                      <p className="text-[10px] text-muted-foreground font-medium max-w-[300px]">
                        Once you delete a sequence, all associated data including
                        analytics and history will be permanently removed.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      onClick={() => setIsDeleteDialogOpen(true)}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-500/20 px-6 rounded-xl"
                    >
                      Delete Sequence
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="max-w-[400px] p-0 overflow-hidden border-none rounded-[32px] bg-white shadow-2xl">
            <div className="relative">
              {/* Background Accent */}
              <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent" />

              <div className="p-8 relative space-y-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-20 h-20 rounded-[28px] bg-red-50 flex items-center justify-center border border-red-100 shadow-inner group">
                    <div className="w-14 h-14 rounded-[22px] bg-red-100 flex items-center justify-center border border-red-200 group-hover:scale-110 transition-transform duration-500">
                      <Trash2 className="w-7 h-7 text-red-600" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <DialogTitle className="text-2xl font-black text-foreground tracking-tight">
                      Delete Sequence?
                    </DialogTitle>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider opacity-60">
                      This action cannot be undone
                    </p>
                  </div>

                  <p className="text-[13px] font-medium text-muted-foreground/80 leading-relaxed px-4">
                    Are you absolutely sure you want to delete <span className="font-black text-foreground">"{sequence.name}"</span>? All analytics, contacts, and history will be permanently wiped.
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <Button
                    onClick={async () => {
                      setIsDeleting(true);
                      try {
                        await deleteSequence(sequence.id);
                        showToast("Sequence deleted successfully", "success");
                        setIsDeleteDialogOpen(false);
                        onBack();
                      } catch (error) {
                        console.error("Failed to delete sequence:", error);
                        showToast("Failed to delete sequence", "error");
                        setIsDeleting(false);
                      }
                    }}
                    disabled={isDeleting}
                    className="h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm shadow-xl shadow-red-500/20 active:scale-[0.98] transition-all"
                  >
                    {isDeleting ? (
                      <>
                        <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      "Yes, Delete Sequence"
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setIsDeleteDialogOpen(false)}
                    disabled={isDeleting}
                    className="h-12 rounded-2xl font-black text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[9999]"
            >
              <div className={cn(
                "px-6 py-4 rounded-3xl shadow-2xl border flex items-center gap-4 backdrop-blur-3xl min-w-[320px] justify-between transition-all",
                toast.type === "success"
                  ? "bg-primary/95 border-primary-foreground/20 text-primary-foreground shadow-primary/20"
                  : toast.type === "error"
                    ? "bg-red-600/95 border-white/20 text-white shadow-red-900/20"
                    : "bg-zinc-900/95 border-white/10 text-white shadow-zinc-950/20"
              )}>
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    toast.type === "success" ? "bg-white/20" : toast.type === "error" ? "bg-white/20" : "bg-primary/20"
                  )}>
                    {toast.type === "success" && <Check className="w-4 h-4" />}
                    {toast.type === "error" && <Info className="w-4 h-4" />}
                    {toast.type === "info" && <Sparkles className="w-4 h-4 text-primary" />}
                  </div>
                  <span className="text-sm font-black tracking-tight">{toast.message}</span>
                </div>
                <button
                  onClick={() => setToast(null)}
                  className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                  <Plus className="w-4 h-4 rotate-45 opacity-60" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div >
    </div>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <line x1="22" y1="2" x2="11" y2="13"></line>
      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
  );
}
