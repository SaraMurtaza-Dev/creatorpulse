"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Send,
  Sparkles,
  RefreshCw,
  Save,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Mail,
  Megaphone,
  Wand2,
  Clock,
  ShieldCheck,
  Video,
  FileText,
  Rocket,
  PauseCircle,
  PlayCircle,
  Ban,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  fetchCampaigns,
  fetchOutreachSequences,
  generateOutreachSequence,
  launchOutreachSequence,
  regenerateOutreachStep,
  togglePauseOutreachSequence,
  updateOutreachEmailDraft,
} from "@/lib/api";
import {
  CampaignOut,
  CreatorOutreachSequenceOut,
  OutreachEmailOut,
  OutreachTone,
} from "@/lib/schemas";

const TONE_OPTIONS: OutreachTone[] = ["Professional", "Casual", "Executive", "Enthusiastic"];

function statusBadgeStyle(status: string): string {
  switch (status) {
    case "Sent":
      return "text-emerald-700 border-emerald-200 bg-emerald-50";
    case "Scheduled":
      return "text-primary border-primary/25 bg-primary/5";
    case "Replied":
      return "text-indigo-700 border-indigo-200 bg-indigo-50";
    case "Paused":
      return "text-slate-600 border-slate-200 bg-slate-100";
    case "Delivery Failed":
      return "text-rose-700 border-rose-200 bg-rose-50";
    default:
      return "text-amber-800 border-amber-200 bg-amber-50";
  }
}

export default function OutreachQueuePage() {
  const [campaigns, setCampaigns] = useState<CampaignOut[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | "">("");
  const [sequences, setSequences] = useState<CreatorOutreachSequenceOut[]>([]);
  const [selectedCreatorId, setSelectedCreatorId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<number | null>(null);
  const [regenStepKey, setRegenStepKey] = useState<string | null>(null);
  const [savingEmailId, setSavingEmailId] = useState<number | null>(null);
  const [launching, setLaunching] = useState(false);
  const [pausing, setPausing] = useState(false);

  // Local editable drafts keyed by email.id
  const [draftEdits, setDraftEdits] = useState<Record<number, { subject: string; body: string }>>({});
  // Per-step selected tone for regeneration (UC-08 Alternative Path)
  const [stepTones, setStepTones] = useState<Record<number, OutreachTone>>({});

  useEffect(() => {
    fetchCampaigns({ status: "active" })
      .then((list: CampaignOut[]) => {
        setCampaigns(list);
        if (list.length > 0) {
          setSelectedCampaignId(list[0].id);
        } else {
          setLoading(false);
        }
      })
      .catch((err) => {
        toast.error(err.message || "Failed to load campaigns");
        setLoading(false);
      });
  }, []);

  const loadSequences = async (campaignId: number) => {
    setLoading(true);
    try {
      const list: CreatorOutreachSequenceOut[] = await fetchOutreachSequences(campaignId);
      setSequences(list);
      // Hydrate editable draft map
      const edits: Record<number, { subject: string; body: string }> = {};
      const tones: Record<number, OutreachTone> = {};
      for (const seq of list) {
        for (const s of seq.steps) {
          edits[s.id] = { subject: s.subject, body: s.body };
          tones[s.id] = (TONE_OPTIONS.includes(s.tone as OutreachTone) ? s.tone : "Professional") as OutreachTone;
        }
      }
      setDraftEdits(edits);
      setStepTones(tones);
      if (list.length > 0 && (!selectedCreatorId || !list.some((x) => x.creator_id === selectedCreatorId))) {
        setSelectedCreatorId(list[0].creator_id);
      } else if (list.length === 0) {
        setSelectedCreatorId(null);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load outreach queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCampaignId !== "") {
      loadSequences(Number(selectedCampaignId));
    }
  }, [selectedCampaignId]);

  const activeSequence = sequences.find((s) => s.creator_id === selectedCreatorId) || null;

  const handleGenerateSequence = async (creatorId: number) => {
    if (selectedCampaignId === "") return;
    setGeneratingId(creatorId);
    try {
      const res: CreatorOutreachSequenceOut = await generateOutreachSequence(
        Number(selectedCampaignId),
        creatorId
      );
      toast.success(
        `Generated 3-step sequence for ${res.creator_name} (${
          res.personalization_source === "recent_videos" ? "referenced recent videos" : "bio & niche fallback"
        }).`
      );
      if (res.warning) {
        toast.info(res.warning);
      }
      setSelectedCreatorId(creatorId);
      await loadSequences(Number(selectedCampaignId));
    } catch (err: any) {
      toast.error(err.message || "Failed to generate sequence");
    } finally {
      setGeneratingId(null);
    }
  };

  const handleRegenerateStep = async (step: OutreachEmailOut) => {
    const tone = stepTones[step.id] || "Professional";
    const key = `${step.creator_id}-${step.step_number}`;
    setRegenStepKey(key);
    try {
      const updated: OutreachEmailOut = await regenerateOutreachStep(
        step.campaign_id,
        step.creator_id,
        step.step_number as 1 | 2 | 3,
        tone
      );
      setDraftEdits((prev) => ({
        ...prev,
        [updated.id]: { subject: updated.subject, body: updated.body },
      }));
      toast.success(`Regenerated Step ${step.step_number} (${step.step_label}) in ${tone} tone.`);
      await loadSequences(step.campaign_id);
    } catch (err: any) {
      toast.error(err.message || "Failed to regenerate step");
    } finally {
      setRegenStepKey(null);
    }
  };

  const handleSaveDraft = async (step: OutreachEmailOut) => {
    const edit = draftEdits[step.id];
    if (!edit) return;
    setSavingEmailId(step.id);
    try {
      const updated: OutreachEmailOut = await updateOutreachEmailDraft(step.id, edit);
      setDraftEdits((prev) => ({
        ...prev,
        [updated.id]: { subject: updated.subject, body: updated.body },
      }));
      toast.success(`Saved edits to Step ${step.step_number} (${step.step_label}).`);
    } catch (err: any) {
      toast.error(err.message || "Failed to save draft");
    } finally {
      setSavingEmailId(null);
    }
  };

  const handleLaunchSequence = async (seq: CreatorOutreachSequenceOut) => {
    setLaunching(true);
    try {
      const res = await launchOutreachSequence(seq.campaign_id, seq.creator_id);
      toast.success(res.message);
      await loadSequences(seq.campaign_id);
    } catch (err: any) {
      toast.error(err.message || "Dispatch failed");
      await loadSequences(seq.campaign_id);
    } finally {
      setLaunching(false);
    }
  };

  const handleTogglePause = async (seq: CreatorOutreachSequenceOut, pause: boolean) => {
    setPausing(true);
    try {
      await togglePauseOutreachSequence(seq.campaign_id, seq.creator_id, pause);
      toast.success(pause ? "Paused scheduled follow-up emails." : "Resumed follow-up emails.");
      await loadSequences(seq.campaign_id);
    } catch (err: any) {
      toast.error(err.message || "Failed to update pause state");
    } finally {
      setPausing(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Send className="w-7 h-7 text-primary shrink-0" />
            AI Outreach Queue &amp; Sequence Editor
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Generate personalized 3-step cold email sequences (Initial Pitch, Value Follow-Up, Final Bump) staged in Pending Approval with 1-click unsubscribe compliance.
          </p>
        </div>

        <div className="flex items-center gap-2.5 bg-card border border-border rounded-xl px-3.5 py-2 shadow-sm shrink-0">
          <Megaphone className="w-4 h-4 text-primary shrink-0" />
          <span className="text-xs font-semibold text-muted-foreground">Campaign:</span>
          {campaigns.length > 0 ? (
            <select
              aria-label="Select active campaign"
              value={selectedCampaignId}
              onChange={(e) => setSelectedCampaignId(Number(e.target.value))}
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs font-semibold max-w-[240px]"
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
                Create Campaign First
              </Button>
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading campaign outreach queue...
        </div>
      ) : sequences.length === 0 ? (
        <Card className="border-dashed border-2 border-border bg-card/50">
          <CardContent className="py-16 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Mail className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold">No creators assigned to this campaign yet</h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                Assign creators from the Discovery Hub first (CRM stage: Assigned), then return here to generate personalized 3-step outreach sequences.
              </p>
            </div>
            <Link href={`/dashboard/targeting${selectedCampaignId ? `?campaignId=${selectedCampaignId}` : ""}`}>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                Open Discovery Hub
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Assigned Creators List */}
          <Card className="lg:col-span-4 border-border shadow-sm">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-base">Assigned Creators ({sequences.length})</CardTitle>
              <CardDescription className="text-xs">
                Select a creator to generate or edit their 3-step sequence.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-2 divide-y divide-border/50 max-h-[70vh] overflow-y-auto">
              {sequences.map((seq) => {
                const isSelected = seq.creator_id === selectedCreatorId;
                const isGen = generatingId === seq.creator_id;
                const hasSteps = seq.steps.length === 3;
                return (
                  <div
                    key={seq.creator_id}
                    onClick={() => setSelectedCreatorId(seq.creator_id)}
                    className={`p-3 rounded-xl cursor-pointer transition-colors space-y-2 ${
                      isSelected ? "bg-primary/[0.07] border border-primary/25" : "hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{seq.creator_name}</p>
                        <p className="text-xs font-mono text-primary truncate">{seq.creator_handle || "—"}</p>
                      </div>
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {seq.crm_stage}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {hasSteps ? (
                        <Badge variant="outline" className="text-[10px] gap-1 text-amber-800 border-amber-200 bg-amber-50">
                          <Clock className="w-3 h-3" />
                          {seq.steps[0].status}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">
                          Not Generated
                        </Badge>
                      )}
                      {seq.brand_fit_score !== null && seq.brand_fit_score !== undefined && (
                        <Badge variant="outline" className="text-[10px] font-mono text-primary border-primary/25">
                          {seq.brand_fit_score}% fit
                        </Badge>
                      )}
                      {seq.missing_email && (
                        <Badge variant="outline" className="text-[10px] gap-1 text-rose-700 border-rose-200 bg-rose-50">
                          <AlertTriangle className="w-3 h-3" />
                          No Email
                        </Badge>
                      )}
                    </div>

                    {!hasSteps && (
                      <Button
                        size="sm"
                        disabled={isGen}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGenerateSequence(seq.creator_id);
                        }}
                        className="w-full h-8 text-xs gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
                      >
                        {isGen ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        Generate 3-Step Sequence
                      </Button>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Right Column: 3-Step Sequence Editor */}
          <div className="lg:col-span-8 space-y-4">
            {!activeSequence ? null : (
              <>
                {/* Creator Header Card */}
                <Card className="border-border shadow-sm">
                  <CardContent className="pt-5 pb-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-bold text-foreground">{activeSequence.creator_name}</h2>
                        <span className="text-xs font-mono text-primary font-semibold">
                          {activeSequence.creator_handle}
                        </span>
                        {activeSequence.personalization_source && (
                          <Badge variant="outline" className="text-[11px] gap-1 bg-primary/5 border-primary/20 text-primary">
                            {activeSequence.personalization_source === "recent_videos" ? (
                              <>
                                <Video className="w-3 h-3" />
                                Referenced Recent Videos
                              </>
                            ) : (
                              <>
                                <FileText className="w-3 h-3" />
                                Bio &amp; Niche Fallback
                              </>
                            )}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Recipient:{" "}
                        {activeSequence.creator_email ? (
                          <span className="font-mono text-foreground">{activeSequence.creator_email}</span>
                        ) : (
                          <span className="text-rose-600 font-semibold">
                            Missing recipient email — flagged &amp; excluded from dispatch (FR-09)
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {activeSequence.steps.length === 3 &&
                        activeSequence.steps[0].status !== "Sent" && (
                          <Button
                            onClick={() => handleLaunchSequence(activeSequence)}
                            disabled={
                              launching || activeSequence.missing_email || activeSequence.unsubscribed
                            }
                            className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                            title={
                              activeSequence.missing_email
                                ? "Missing recipient email (FR-09)"
                                : activeSequence.unsubscribed
                                ? "Creator opted out (NFR-08)"
                                : "Approve & dispatch Step 1 + schedule follow-ups"
                            }
                          >
                            {launching ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Rocket className="w-4 h-4" />
                            )}
                            Approve &amp; Launch Sequence
                          </Button>
                        )}

                      {activeSequence.steps.some((s) => s.status === "Scheduled") && (
                        <Button
                          variant="outline"
                          disabled={pausing}
                          onClick={() => handleTogglePause(activeSequence, true)}
                          className="gap-1.5 text-amber-800 border-amber-300 hover:bg-amber-50"
                        >
                          {pausing ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <PauseCircle className="w-4 h-4" />
                          )}
                          Pause Follow-Ups
                        </Button>
                      )}

                      {activeSequence.steps.some((s) => s.status === "Paused") &&
                        !activeSequence.unsubscribed && (
                          <Button
                            variant="outline"
                            disabled={pausing}
                            onClick={() => handleTogglePause(activeSequence, false)}
                            className="gap-1.5 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                          >
                            {pausing ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <PlayCircle className="w-4 h-4" />
                            )}
                            Resume Follow-Ups
                          </Button>
                        )}

                      <Button
                        variant={activeSequence.steps.length === 3 ? "outline" : "default"}
                        onClick={() => handleGenerateSequence(activeSequence.creator_id)}
                        disabled={generatingId === activeSequence.creator_id}
                        className={
                          activeSequence.steps.length === 3
                            ? "gap-2"
                            : "gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                        }
                      >
                        {generatingId === activeSequence.creator_id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Wand2 className="w-4 h-4" />
                        )}
                        {activeSequence.steps.length === 3
                          ? "Regenerate All 3 Steps"
                          : "Generate Outreach Sequence"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {activeSequence.unsubscribed && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 flex items-center gap-2.5 text-xs text-rose-800">
                    <Ban className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>
                      <strong>Opted Out (NFR-08):</strong> This creator clicked 1-click unsubscribe. All follow-ups are paused and dispatch is permanently blocked.
                    </span>
                  </div>
                )}

                {/* 3-Step Editor Cards */}
                {activeSequence.steps.length === 0 ? (
                  <Card className="border-dashed border-2 border-border">
                    <CardContent className="py-12 text-center space-y-3">
                      <Sparkles className="w-8 h-8 text-primary mx-auto" />
                      <h3 className="font-bold text-base">Ready to draft personalized 3-step outreach</h3>
                      <p className="text-xs text-muted-foreground max-w-md mx-auto">
                        Click <strong>Generate Outreach Sequence</strong> above to create Step 1 (Initial Pitch), Step 2 (Value Follow-Up), and Step 3 (Final Bump) in <strong>Pending Approval</strong> status.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {activeSequence.steps.map((step) => {
                      const edit = draftEdits[step.id] || { subject: step.subject, body: step.body };
                      const stepTone = stepTones[step.id] || "Professional";
                      const isRegen = regenStepKey === `${step.creator_id}-${step.step_number}`;
                      const isSaving = savingEmailId === step.id;

                      return (
                        <Card key={step.id} className="border-border shadow-sm">
                          <CardHeader className="pb-3 border-b border-border/60 flex flex-row flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <Badge className="bg-primary text-primary-foreground font-mono text-xs">
                                Step {step.step_number}
                              </Badge>
                              <CardTitle className="text-base">{step.step_label}</CardTitle>
                              <span className="text-xs text-muted-foreground">Day {step.delay_days}</span>
                              <Badge variant="outline" className={`text-[11px] gap-1 ${statusBadgeStyle(step.status)}`}>
                                {step.status === "Sent" ? (
                                  <CheckCircle2 className="w-3 h-3" />
                                ) : step.status === "Delivery Failed" ? (
                                  <XCircle className="w-3 h-3" />
                                ) : (
                                  <Clock className="w-3 h-3" />
                                )}
                                {step.status}
                              </Badge>
                              {step.delivery_mode && step.delivery_mode !== "pending" && (
                                <Badge variant="secondary" className="text-[10px] font-mono uppercase">
                                  {step.delivery_mode === "sandbox" ? "Sandbox" : "Live SMTP"}
                                </Badge>
                              )}
                            </div>

                            {/* UC-08 Alternative Path: Tone Selector + Regenerate Specific Step */}
                            <div className="flex items-center gap-2">
                              <select
                                aria-label={`Tone for Step ${step.step_number}`}
                                value={stepTone}
                                onChange={(e) =>
                                  setStepTones((prev) => ({
                                    ...prev,
                                    [step.id]: e.target.value as OutreachTone,
                                  }))
                                }
                                className="h-8 rounded-md border border-input bg-background px-2 text-xs font-medium"
                              >
                                {TONE_OPTIONS.map((t) => (
                                  <option key={t} value={t}>
                                    {t} Tone
                                  </option>
                                ))}
                              </select>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isRegen}
                                onClick={() => handleRegenerateStep(step)}
                                className="h-8 text-xs gap-1.5"
                              >
                                {isRegen ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <RefreshCw className="w-3.5 h-3.5" />
                                )}
                                Regenerate Step
                              </Button>
                            </div>
                          </CardHeader>

                          <CardContent className="pt-4 space-y-3">
                            {step.error_message && (
                              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                                <span>{step.error_message}</span>
                              </div>
                            )}
                            <div className="space-y-1.5">
                              <Label htmlFor={`subj-${step.id}`} className="text-xs">
                                Subject Line
                              </Label>
                              <Input
                                id={`subj-${step.id}`}
                                value={edit.subject}
                                onChange={(e) =>
                                  setDraftEdits((prev) => ({
                                    ...prev,
                                    [step.id]: { ...edit, subject: e.target.value },
                                  }))
                                }
                                className="bg-background text-sm font-medium"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <Label htmlFor={`body-${step.id}`} className="text-xs">
                                Email Body (includes mandatory 1-click unsubscribe footer)
                              </Label>
                              <Textarea
                                id={`body-${step.id}`}
                                rows={8}
                                value={edit.body}
                                onChange={(e) =>
                                  setDraftEdits((prev) => ({
                                    ...prev,
                                    [step.id]: { ...edit, body: e.target.value },
                                  }))
                                }
                                className="bg-background text-sm leading-relaxed font-sans"
                              />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <span className="text-[11px] text-emerald-700 inline-flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                NFR-08 compliant · 1-click opt-out token attached
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isSaving}
                                onClick={() => handleSaveDraft(step)}
                                className="h-8 text-xs gap-1.5"
                              >
                                {isSaving ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Save className="w-3.5 h-3.5" />
                                )}
                                Save Draft
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
