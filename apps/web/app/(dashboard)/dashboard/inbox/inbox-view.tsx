"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Inbox,
  FlaskConical,
  Send,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Loader2,
  RefreshCw,
  Megaphone,
  Smile,
  Meh,
  Frown,
  MessageSquareText,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  confirmCrmStage,
  fetchCampaigns,
  fetchOutreachSequences,
  fetchTriageReplies,
  sendSmartReplyResponse,
  simulateCreatorReply,
} from "@/lib/api";
import { CampaignOut, CreatorOutreachSequenceOut, TriageReplyOut } from "@/lib/schemas";

const SIMULATOR_PRESETS = [
  {
    label: "Interested",
    body: "Hey! Thanks for reaching out — I love what you're building and would be super excited to collaborate. Can you send over the full brief?",
  },
  {
    label: "Rate Negotiation",
    body: "Sounds like a great fit for my audience! My standard rate card is $850 flat fee for a dedicated 60s YouTube integration. Does your budget have room for that?",
  },
  {
    label: "Sample Request",
    body: "I'd love to try the product first before committing! Where should I send my shipping address so you can ship a sample kit?",
  },
  {
    label: "Out-of-Office",
    body: "Auto-Reply: I am currently out of office on vacation with limited access to email until next Monday.",
  },
  {
    label: "Declined",
    body: "Thanks for thinking of me, but I'm booked solid this quarter and will have to pass on this campaign.",
  },
  {
    label: "Ambiguous (Low Confidence)",
    body: "Hmm maybe, let me circle back next week.",
  },
];

const INTENT_FILTERS = [
  { label: "All Replies", value: "" },
  { label: "Needs Manual Review", value: "__review__" },
  { label: "Interested", value: "Interested" },
  { label: "Rate Negotiation", value: "Rate Negotiation" },
  { label: "Sample Request", value: "Sample Request" },
  { label: "Declined", value: "Declined" },
  { label: "Out-of-Office", value: "Out-of-Office" },
];

function sentimentBadge(sentiment: string) {
  if (sentiment === "Positive") {
    return (
      <Badge variant="outline" className="gap-1 text-emerald-700 border-emerald-200 bg-emerald-50 text-[11px]">
        <Smile className="w-3 h-3" /> Positive
      </Badge>
    );
  }
  if (sentiment === "Negative") {
    return (
      <Badge variant="outline" className="gap-1 text-rose-700 border-rose-200 bg-rose-50 text-[11px]">
        <Frown className="w-3 h-3" /> Negative
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="gap-1 text-slate-700 border-slate-200 bg-slate-100 text-[11px]">
      <Meh className="w-3 h-3" /> Neutral
    </Badge>
  );
}

export default function InboxClientPage() {
  const [campaigns, setCampaigns] = useState<CampaignOut[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | "">("");
  const [campaignCreators, setCampaignCreators] = useState<CreatorOutreachSequenceOut[]>([]);
  const [replies, setReplies] = useState<TriageReplyOut[]>([]);
  const [selectedReplyId, setSelectedReplyId] = useState<number | null>(null);
  const [filterKey, setFilterKey] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Smart Reply Editor
  const [replyDraft, setReplyDraft] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStage, setUpdatingStage] = useState(false);

  // Interactive Reply Simulator Modal
  const [simOpen, setSimOpen] = useState(false);
  const [simCreatorId, setSimCreatorId] = useState<number | "">("");
  const [simSubject, setSimSubject] = useState("Re: Partnership Opportunity");
  const [simBody, setSimBody] = useState(SIMULATOR_PRESETS[0].body);
  const [simRunning, setSimRunning] = useState(false);

  const loadCampaigns = async () => {
    try {
      const list: CampaignOut[] = await fetchCampaigns({ status: "active" });
      setCampaigns(list);
      if (list.length > 0 && selectedCampaignId === "") {
        setSelectedCampaignId(list[0].id);
      } else if (list.length === 0) {
        setLoading(false);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load campaigns");
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadInboxData = async (campaignId: number, activeFilter: string = filterKey) => {
    setLoading(true);
    try {
      const [replyList, seqList, updatedCampaigns] = await Promise.all([
        fetchTriageReplies({
          campaign_id: campaignId,
          intent: activeFilter && activeFilter !== "__review__" ? activeFilter : undefined,
          needs_review: activeFilter === "__review__" ? true : undefined,
        }),
        fetchOutreachSequences(campaignId).catch(() => []),
        fetchCampaigns({ status: "active" }).catch(() => campaigns),
      ]);
      setReplies(replyList);
      setCampaignCreators(seqList);
      setCampaigns(updatedCampaigns);

      if (seqList.length > 0 && simCreatorId === "") {
        setSimCreatorId(seqList[0].creator_id);
      }

      if (replyList.length > 0) {
        const keep = replyList.find((r: TriageReplyOut) => r.id === selectedReplyId) || replyList[0];
        setSelectedReplyId(keep.id);
        setReplyDraft(keep.suggested_reply || "");
      } else {
        setSelectedReplyId(null);
        setReplyDraft("");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load inbox replies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCampaignId !== "") {
      loadInboxData(Number(selectedCampaignId), filterKey);
    }
  }, [selectedCampaignId, filterKey]);

  const activeReply = replies.find((r) => r.id === selectedReplyId) || null;
  const activeCampaign = campaigns.find((c) => c.id === Number(selectedCampaignId)) || null;

  const handleSelectReply = (r: TriageReplyOut) => {
    setSelectedReplyId(r.id);
    setReplyDraft(r.suggested_reply || "");
  };

  const handleSimulateReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCampaignId === "" || simCreatorId === "") {
      toast.error("Assign at least one creator to this campaign before simulating a reply.");
      return;
    }
    setSimRunning(true);
    try {
      const res: TriageReplyOut = await simulateCreatorReply({
        campaign_id: Number(selectedCampaignId),
        creator_id: Number(simCreatorId),
        subject: simSubject,
        body: simBody,
      });
      toast.success(
        `Triaged as ${res.intent} (${res.sentiment}, ${Math.round(res.confidence * 100)}% confidence) → CRM stage: ${res.crm_stage}`
      );
      setSimOpen(false);
      setSelectedReplyId(res.id);
      await loadInboxData(Number(selectedCampaignId), "");
      setFilterKey("");
    } catch (err: any) {
      toast.error(err.message || "Reply simulation failed");
    } finally {
      setSimRunning(false);
    }
  };

  const handleConfirmStage = async (
    stage: "Assigned" | "Contacted" | "Replied" | "Negotiating" | "Onboarded" | "Declined"
  ) => {
    if (!activeReply) return;
    setUpdatingStage(true);
    try {
      const res = await confirmCrmStage({
        campaign_id: activeReply.campaign_id,
        creator_id: activeReply.creator_id,
        crm_stage: stage,
        reply_id: activeReply.id,
      });
      toast.success(res.message);
      await loadInboxData(activeReply.campaign_id, filterKey);
    } catch (err: any) {
      toast.error(err.message || "Failed to update CRM stage");
    } finally {
      setUpdatingStage(false);
    }
  };

  const handleSendSmartReply = async () => {
    if (!activeReply || !replyDraft.trim()) return;
    setSendingReply(true);
    try {
      const res = await sendSmartReplyResponse(activeReply.id, { body: replyDraft });
      toast.success(res.message);
      await loadInboxData(activeReply.campaign_id, filterKey);
    } catch (err: any) {
      toast.error(err.message || "Failed to send reply");
    } finally {
      setSendingReply(false);
    }
  };

  const pipeline = activeCampaign?.pipeline || {
    assigned: 0,
    contacted: 0,
    replied: 0,
    negotiating: 0,
    onboarded: 0,
    declined: 0,
    total: 0,
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Inbox className="w-7 h-7 text-primary shrink-0" />
            Autonomous Reply Triage &amp; CRM Pipeline
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            NLP classifies incoming replies by Sentiment &amp; Intent, updates CRM stages automatically, flags low-confidence threads, and drafts smart replies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            onClick={() => setSimOpen(true)}
            disabled={selectedCampaignId === "" || campaignCreators.length === 0}
            className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
          >
            <FlaskConical className="w-4 h-4" />
            Simulate Incoming Reply
          </Button>

          <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-3 py-1.5 shadow-sm">
            <Megaphone className="w-4 h-4 text-primary shrink-0" />
            {campaigns.length > 0 ? (
              <select
                aria-label="Filter inbox by campaign"
                value={selectedCampaignId}
                onChange={(e) => setSelectedCampaignId(Number(e.target.value))}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs font-semibold max-w-[220px]"
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            ) : (
              <Link href="/dashboard/campaigns">
                <Button size="sm" variant="outline" className="h-8 text-xs">
                  Create Campaign
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 6-Stage CRM Pipeline Strip (FR-10) */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Assigned", count: pipeline.assigned, color: "text-slate-700" },
          { label: "Contacted", count: pipeline.contacted, color: "text-primary" },
          { label: "Replied", count: pipeline.replied, color: "text-indigo-700" },
          { label: "Negotiating", count: pipeline.negotiating, color: "text-amber-700" },
          { label: "Onboarded", count: pipeline.onboarded, color: "text-emerald-700" },
          { label: "Declined", count: pipeline.declined, color: "text-rose-700" },
        ].map((stage) => (
          <Card key={stage.label} className="border-border shadow-sm">
            <CardContent className="pt-4 pb-3.5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {stage.label}
              </p>
              <p className={`text-2xl font-black font-mono mt-0.5 ${stage.color}`}>{stage.count}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {INTENT_FILTERS.map((f) => (
            <Button
              key={f.value || "all"}
              size="sm"
              variant={filterKey === f.value ? "default" : "outline"}
              onClick={() => setFilterKey(f.value)}
              className="h-8 text-xs"
            >
              {f.label}
            </Button>
          ))}
        </div>
        {selectedCampaignId !== "" && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => loadInboxData(Number(selectedCampaignId), filterKey)}
            className="gap-1.5 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        )}
      </div>

      {/* Split-Pane Inbox */}
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading triaged replies...
        </div>
      ) : replies.length === 0 ? (
        <Card className="border-dashed border-2 border-border bg-card/50">
          <CardContent className="py-16 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <MessageSquareText className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold">No triaged replies yet</h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                Use the interactive <strong>Simulate Incoming Reply</strong> console (or send a webhook to{" "}
                <code className="font-mono text-xs">POST /triage/webhook</code>) to test autonomous NLP classification and CRM stage updates.
              </p>
            </div>
            <Button
              onClick={() => setSimOpen(true)}
              disabled={selectedCampaignId === "" || campaignCreators.length === 0}
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
            >
              <FlaskConical className="w-4 h-4" />
              Simulate Incoming Reply
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Thread List */}
          <Card className="lg:col-span-4 border-border shadow-sm">
            <CardHeader className="py-3 border-b border-border/60">
              <CardTitle className="text-sm">Triaged Threads ({replies.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-2 divide-y divide-border/50 max-h-[68vh] overflow-y-auto">
              {replies.map((r) => {
                const isSelected = r.id === selectedReplyId;
                return (
                  <div
                    key={r.id}
                    onClick={() => handleSelectReply(r)}
                    className={`p-3 rounded-xl cursor-pointer transition-colors space-y-1.5 ${
                      isSelected ? "bg-primary/[0.07] border border-primary/25" : "hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{r.creator_name}</p>
                        <p className="text-[11px] font-mono text-primary truncate">{r.creator_handle || r.sender_email}</p>
                      </div>
                      <Badge className="bg-primary/10 text-primary border border-primary/20 text-[10px] shrink-0">
                        {r.crm_stage}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{r.body}</p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {sentimentBadge(r.sentiment)}
                      <Badge variant="secondary" className="text-[10px]">
                        {r.intent}
                      </Badge>
                      {r.needs_manual_review && (
                        <Badge variant="outline" className="text-[10px] gap-1 text-amber-800 border-amber-300 bg-amber-50">
                          <AlertTriangle className="w-3 h-3" />
                          Needs Review
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Right Thread Detail & Smart Reply Editor */}
          <div className="lg:col-span-8 space-y-4">
            {activeReply && (
              <>
                <Card className="border-border shadow-sm">
                  <CardHeader className="pb-3 border-b border-border/60">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <CardTitle className="text-lg">{activeReply.creator_name}</CardTitle>
                          <Badge className="bg-primary text-primary-foreground text-xs">
                            CRM Stage: {activeReply.crm_stage}
                          </Badge>
                          <Badge variant="outline" className="text-[11px] font-mono">
                            {Math.round(activeReply.confidence * 100)}% confidence
                          </Badge>
                        </div>
                        <CardDescription className="text-xs">
                          From <span className="font-mono text-foreground">{activeReply.sender_email}</span> ·{" "}
                          {activeReply.subject || "Re: Partnership Opportunity"}
                        </CardDescription>
                      </div>

                      {/* Manager Final Outcome Confirmation (FR-10) */}
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          disabled={updatingStage || activeReply.crm_stage === "Onboarded"}
                          onClick={() => handleConfirmStage("Onboarded")}
                          className="h-8 text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Confirm Onboarded
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updatingStage || activeReply.crm_stage === "Declined"}
                          onClick={() => handleConfirmStage("Declined")}
                          className="h-8 text-xs gap-1.5 text-rose-700 border-rose-200 hover:bg-rose-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Confirm Declined
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-4 space-y-4">
                    {/* Low-Confidence Warning (UC-10 Exception) */}
                    {activeReply.needs_manual_review && (
                      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex items-start gap-2.5 text-xs text-amber-900">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Needs Manual Review — Low NLP Confidence ({Math.round(activeReply.confidence * 100)}%)</p>
                          <p className="mt-0.5">
                            This reply was ambiguous, so the CRM stage was left unchanged. Please review the message and confirm the appropriate stage or send a manual response.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* NLP Classification Tags */}
                    <div className="flex flex-wrap items-center gap-2">
                      {sentimentBadge(activeReply.sentiment)}
                      <Badge variant="outline" className="text-xs border-primary/25 text-primary bg-primary/5 gap-1">
                        <Sparkles className="w-3 h-3" />
                        Intent: {activeReply.intent}
                      </Badge>
                      <Badge variant="secondary" className="text-[11px] font-mono">
                        Source: {activeReply.source}
                      </Badge>
                    </div>

                    {/* Incoming Creator Message */}
                    <div className="rounded-xl bg-muted/30 border border-border p-4 text-sm text-foreground whitespace-pre-line leading-relaxed">
                      {activeReply.body}
                    </div>

                    {/* Smart Reply Draft Editor */}
                    <div className="space-y-2 pt-2 border-t border-border/60">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="smart-reply" className="text-xs font-semibold flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-primary" />
                          AI Smart Reply Draft (Editable)
                        </Label>
                        {activeReply.manager_response_sent && (
                          <Badge variant="outline" className="text-[11px] text-emerald-700 border-emerald-200 bg-emerald-50 gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Response Sent
                          </Badge>
                        )}
                      </div>
                      <Textarea
                        id="smart-reply"
                        rows={6}
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        className="bg-background text-sm leading-relaxed"
                      />
                      <div className="flex justify-end">
                        <Button
                          onClick={handleSendSmartReply}
                          disabled={sendingReply || !replyDraft.trim()}
                          className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                        >
                          {sendingReply ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                          Send Smart Reply
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      )}

      {/* Interactive Reply Simulator Dialog (UC-10 Action 1) */}
      <Dialog open={simOpen} onOpenChange={setSimOpen}>
        <DialogContent className="sm:max-w-[580px] max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-primary" />
              Interactive Reply Simulator
            </DialogTitle>
            <DialogDescription>
              Simulate an incoming creator email reply to test NLP Sentiment &amp; Intent classification, automatic CRM stage transitions, and Smart Reply drafts.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSimulateReply} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="sim-creator">Creator</Label>
              <select
                id="sim-creator"
                value={simCreatorId}
                onChange={(e) => setSimCreatorId(Number(e.target.value))}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                required
              >
                {campaignCreators.map((c) => (
                  <option key={c.creator_id} value={c.creator_id}>
                    {c.creator_name} ({c.creator_handle || c.creator_email || "no handle"}) — Stage: {c.crm_stage}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Quick Scenario Presets</Label>
              <div className="flex flex-wrap gap-1.5">
                {SIMULATOR_PRESETS.map((p) => (
                  <Button
                    key={p.label}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSimBody(p.body)}
                    className="h-7 text-xs"
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sim-subject">Subject</Label>
              <Input
                id="sim-subject"
                value={simSubject}
                onChange={(e) => setSimSubject(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sim-body">Incoming Reply Message</Label>
              <Textarea
                id="sim-body"
                rows={4}
                value={simBody}
                onChange={(e) => setSimBody(e.target.value)}
                required
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSimOpen(false)} disabled={simRunning}>
                Cancel
              </Button>
              <Button type="submit" disabled={simRunning} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                {simRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Run NLP Triage
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
