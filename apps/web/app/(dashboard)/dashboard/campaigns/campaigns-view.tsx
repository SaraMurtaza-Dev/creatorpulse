"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Copy,
  Archive,
  ArchiveRestore,
  Pencil,
  Globe,
  Tag,
  Wallet,
  Sparkles,
  FileText,
  ArrowRight,
  Loader2,
  RefreshCw,
  Megaphone,
  CheckCircle2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  archiveCampaign,
  createCampaign,
  duplicateCampaign,
  fetchCampaigns,
  updateCampaign,
} from "@/lib/api";
import { CampaignCreateSchema, CampaignOut, OutreachTone } from "@/lib/schemas";

const TONE_OPTIONS: OutreachTone[] = ["Professional", "Casual", "Executive", "Enthusiastic"];

interface BriefFormState {
  title: string;
  product_description: string;
  target_niche: string;
  target_audience: string;
  audience_geography: string;
  deliverables: string;
  compensation_terms: string;
  outreach_tone: OutreachTone;
}

const EMPTY_FORM: BriefFormState = {
  title: "",
  product_description: "",
  target_niche: "",
  target_audience: "",
  audience_geography: "",
  deliverables: "",
  compensation_terms: "",
  outreach_tone: "Professional",
};

export default function CampaignsClientPage() {
  const [campaigns, setCampaigns] = useState<CampaignOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<"active" | "archived" | "all">("active");
  const [toneFilter, setToneFilter] = useState<string>("");
  const [busyId, setBusyId] = useState<number | null>(null);

  // Create / Edit Dialog State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<CampaignOut | null>(null);
  const [form, setForm] = useState<BriefFormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof BriefFormState, string>>>({});
  const [saving, setSaving] = useState(false);

  const loadCampaigns = async (opts?: { q?: string; status?: "active" | "archived" | "all"; tone?: string }) => {
    setLoading(true);
    try {
      const data: CampaignOut[] = await fetchCampaigns({
        q: (opts?.q ?? searchQuery).trim() || undefined,
        status: opts?.status ?? statusTab,
        tone: (opts?.tone ?? toneFilter) || undefined,
      });
      setCampaigns(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load brand campaigns");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const openCreateModal = () => {
    setEditingCampaign(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditModal = (c: CampaignOut) => {
    setEditingCampaign(c);
    setForm({
      title: c.title,
      product_description: c.product_description,
      target_niche: c.target_niche,
      target_audience: c.target_audience || "",
      audience_geography: c.audience_geography,
      deliverables: c.deliverables,
      compensation_terms: c.compensation_terms,
      outreach_tone: (TONE_OPTIONS.includes(c.outreach_tone as OutreachTone)
        ? c.outreach_tone
        : "Professional") as OutreachTone,
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleFieldChange = (field: keyof BriefFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = CampaignCreateSchema.safeParse(form);
    if (!parsed.success) {
      const errs: Partial<Record<keyof BriefFormState, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof BriefFormState;
        if (key && !errs[key]) {
          errs[key] = issue.message;
        }
      }
      setFieldErrors(errs);
      toast.error("Please fill in all mandatory campaign brief fields.");
      return;
    }

    setSaving(true);
    try {
      if (editingCampaign) {
        await updateCampaign(editingCampaign.id, parsed.data);
        toast.success(`Updated campaign "${parsed.data.title}"`);
      } else {
        await createCampaign(parsed.data);
        toast.success(`Created campaign "${parsed.data.title}" with an empty outreach pipeline.`);
      }
      setModalOpen(false);
      await loadCampaigns();
    } catch (err: any) {
      toast.error(err.message || "Failed to save campaign");
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (c: CampaignOut) => {
    setBusyId(c.id);
    try {
      const copy = await duplicateCampaign(c.id);
      toast.success(`Duplicated template as "${copy.title}"`);
      setStatusTab("active");
      await loadCampaigns({ status: "active" });
    } catch (err: any) {
      toast.error(err.message || "Failed to duplicate campaign");
    } finally {
      setBusyId(null);
    }
  };

  const handleArchiveToggle = async (c: CampaignOut) => {
    setBusyId(c.id);
    try {
      const nextArchived = !c.is_archived;
      await archiveCampaign(c.id, nextArchived);
      toast.success(nextArchived ? `Archived "${c.title}"` : `Restored "${c.title}" to Active`);
      await loadCampaigns();
    } catch (err: any) {
      toast.error(err.message || "Failed to update archive status");
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = campaigns.filter((c) => !c.is_archived).length;
  const archivedCount = campaigns.filter((c) => c.is_archived).length;
  const totalAssigned = campaigns.reduce((sum, c) => sum + (c.pipeline?.total || 0), 0);
  const totalOnboarded = campaigns.reduce((sum, c) => sum + (c.pipeline?.onboarded || 0), 0);

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Megaphone className="w-7 h-7 text-primary shrink-0" />
            Brand Campaigns &amp; Product Briefs
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Define product descriptions, target niches, audience geography, deliverables, compensation terms, and outreach tone.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={() => loadCampaigns()} disabled={loading} className="gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button onClick={openCreateModal} className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="w-4 h-4" />
            New Campaign
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Shown Campaigns</p>
            <p className="text-2xl font-bold mt-1">{campaigns.length}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Briefs</p>
            <p className="text-2xl font-bold mt-1 text-primary">{activeCount}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Creators in Pipelines</p>
            <p className="text-2xl font-bold mt-1">{totalAssigned}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Onboarded Deals</p>
            <p className="text-2xl font-bold mt-1 text-emerald-600">{totalOnboarded}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadCampaigns({ q: searchQuery });
          }}
          className="relative flex-1 min-w-[240px] max-w-md"
        >
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, niche, geography, or product..."
            className="pl-9 bg-card"
            aria-label="Search campaigns"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {(["active", "archived", "all"] as const).map((tab) => (
            <Button
              key={tab}
              size="sm"
              variant={statusTab === tab ? "default" : "outline"}
              onClick={() => {
                setStatusTab(tab);
                loadCampaigns({ status: tab });
              }}
              className="capitalize"
            >
              {tab}
              {tab === "archived" && archivedCount > 0 ? ` (${archivedCount})` : ""}
            </Button>
          ))}

          <select
            aria-label="Filter by outreach tone"
            value={toneFilter}
            onChange={(e) => {
              setToneFilter(e.target.value);
              loadCampaigns({ tone: e.target.value });
            }}
            className="h-9 rounded-md border border-input bg-card px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">All Tones</option>
            {TONE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t} Tone
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Campaign List */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading brand campaigns...
        </div>
      ) : campaigns.length === 0 ? (
        <Card className="border-dashed border-2 border-border bg-card/50">
          <CardContent className="py-16 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Megaphone className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold">No {statusTab === "all" ? "" : statusTab} campaigns found</h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                Create your first Brand Campaign &amp; Product Brief to define your niche, deliverables, compensation, and outreach tone.
              </p>
            </div>
            <Button onClick={openCreateModal} className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4" />
              New Campaign
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {campaigns.map((c) => {
            const isBusy = busyId === c.id;
            return (
              <Card key={c.id} className="border-border shadow-sm flex flex-col justify-between hover:border-primary/30 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-lg leading-snug">{c.title}</CardTitle>
                        {c.is_archived ? (
                          <Badge variant="outline" className="text-muted-foreground bg-muted/40">
                            Archived
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-emerald-700 border-emerald-200 bg-emerald-50 gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Active
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="line-clamp-2 text-xs">
                        {c.product_description}
                      </CardDescription>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <Badge variant="secondary" className="gap-1 text-xs">
                      <Tag className="w-3 h-3 text-primary" />
                      {c.target_niche}
                    </Badge>
                    <Badge variant="outline" className="gap-1 text-xs">
                      <Globe className="w-3 h-3 text-primary" />
                      {c.audience_geography}
                    </Badge>
                    <Badge variant="outline" className="gap-1 text-xs border-primary/25 text-primary bg-primary/5">
                      <Sparkles className="w-3 h-3" />
                      {c.outreach_tone}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-muted/25 rounded-xl p-3 border border-border/60">
                    <div>
                      <p className="text-muted-foreground font-medium flex items-center gap-1 mb-0.5">
                        <FileText className="w-3.5 h-3.5" /> Deliverables
                      </p>
                      <p className="text-foreground font-medium line-clamp-2">{c.deliverables}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground font-medium flex items-center gap-1 mb-0.5">
                        <Wallet className="w-3.5 h-3.5" /> Compensation
                      </p>
                      <p className="text-foreground font-medium line-clamp-2">{c.compensation_terms}</p>
                    </div>
                  </div>

                  {/* Pipeline Stage Summary */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-muted-foreground flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Outreach Pipeline
                      </span>
                      <span className="font-semibold text-foreground">{c.pipeline?.total || 0} Creators</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 text-center text-[11px]">
                      <div className="rounded-lg bg-muted/40 py-1.5 px-1">
                        <p className="font-bold text-foreground">{c.pipeline?.assigned || 0}</p>
                        <p className="text-muted-foreground truncate">Assigned</p>
                      </div>
                      <div className="rounded-lg bg-muted/40 py-1.5 px-1">
                        <p className="font-bold text-foreground">{c.pipeline?.contacted || 0}</p>
                        <p className="text-muted-foreground truncate">Contacted</p>
                      </div>
                      <div className="rounded-lg bg-muted/40 py-1.5 px-1">
                        <p className="font-bold text-foreground">{c.pipeline?.replied || 0}</p>
                        <p className="text-muted-foreground truncate">Replied</p>
                      </div>
                      <div className="rounded-lg bg-muted/40 py-1.5 px-1">
                        <p className="font-bold text-foreground">{c.pipeline?.negotiating || 0}</p>
                        <p className="text-muted-foreground truncate">Negotiating</p>
                      </div>
                      <div className="rounded-lg bg-emerald-50 border border-emerald-200/70 py-1.5 px-1">
                        <p className="font-bold text-emerald-700">{c.pipeline?.onboarded || 0}</p>
                        <p className="text-emerald-700 truncate">Onboarded</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEditModal(c)} disabled={isBusy} className="gap-1.5 h-8 text-xs">
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDuplicate(c)}
                        disabled={isBusy}
                        className="gap-1.5 h-8 text-xs"
                        title="Duplicate campaign template"
                      >
                        {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Copy className="w-3.5 h-3.5" />}
                        Duplicate
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleArchiveToggle(c)}
                        disabled={isBusy}
                        className="gap-1.5 h-8 text-xs text-muted-foreground hover:text-foreground"
                      >
                        {c.is_archived ? (
                          <>
                            <ArchiveRestore className="w-3.5 h-3.5" />
                            Restore
                          </>
                        ) : (
                          <>
                            <Archive className="w-3.5 h-3.5" />
                            Archive
                          </>
                        )}
                      </Button>
                    </div>

                    {!c.is_archived && (
                      <Link href={`/dashboard/targeting?campaignId=${c.id}`}>
                        <Button size="sm" className="h-8 text-xs gap-1 bg-primary hover:bg-primary/90 text-primary-foreground">
                          Assign Creators
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* New / Edit Brand Campaign Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[600px] p-0 gap-0 overflow-hidden">
          <form onSubmit={handleSaveCampaign} noValidate className="flex flex-col max-h-[85vh]">
            <DialogHeader className="px-6 pt-5 pb-3 border-b border-border/60 shrink-0">
              <DialogTitle>{editingCampaign ? "Edit Campaign Brief" : "New Brand Campaign"}</DialogTitle>
              <DialogDescription>
                Define the product brief, target niche, deliverables, compensation offer, and AI outreach tone.
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto min-h-0 px-6 py-4 space-y-3.5">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="camp-title">
                Campaign Title <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="camp-title"
                placeholder="Summer Glow Serum Launch 2026"
                value={form.title}
                onChange={(e) => handleFieldChange("title", e.target.value)}
                className={fieldErrors.title ? "border-rose-500 focus-visible:ring-rose-500" : ""}
              />
              {fieldErrors.title && <p className="text-xs text-rose-600">{fieldErrors.title}</p>}
            </div>

            {/* Product Description */}
            <div className="space-y-1.5">
              <Label htmlFor="camp-desc">
                Product Description <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                id="camp-desc"
                rows={3}
                placeholder="Describe your product, key differentiators, and why creators' audiences will love it..."
                value={form.product_description}
                onChange={(e) => handleFieldChange("product_description", e.target.value)}
                className={fieldErrors.product_description ? "border-rose-500 focus-visible:ring-rose-500" : ""}
              />
              {fieldErrors.product_description && (
                <p className="text-xs text-rose-600">{fieldErrors.product_description}</p>
              )}
            </div>

            {/* Niche & Geography */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="camp-niche">
                  Target Niche <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="camp-niche"
                  placeholder="Clean Skincare, Tech & SaaS..."
                  value={form.target_niche}
                  onChange={(e) => handleFieldChange("target_niche", e.target.value)}
                  className={fieldErrors.target_niche ? "border-rose-500 focus-visible:ring-rose-500" : ""}
                />
                {fieldErrors.target_niche && <p className="text-xs text-rose-600">{fieldErrors.target_niche}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="camp-geo">
                  Audience Geography <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="camp-geo"
                  placeholder="United States, UK, Canada"
                  value={form.audience_geography}
                  onChange={(e) => handleFieldChange("audience_geography", e.target.value)}
                  className={fieldErrors.audience_geography ? "border-rose-500 focus-visible:ring-rose-500" : ""}
                />
                {fieldErrors.audience_geography && (
                  <p className="text-xs text-rose-600">{fieldErrors.audience_geography}</p>
                )}
              </div>
            </div>

            {/* Target Audience (Optional) & Outreach Tone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="camp-audience">Target Audience (Optional)</Label>
                <Input
                  id="camp-audience"
                  placeholder="Women 22–38 interested in clean beauty"
                  value={form.target_audience}
                  onChange={(e) => handleFieldChange("target_audience", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="camp-tone">
                  Outreach Tone <span className="text-rose-500">*</span>
                </Label>
                <select
                  id="camp-tone"
                  value={form.outreach_tone}
                  onChange={(e) => handleFieldChange("outreach_tone", e.target.value as OutreachTone)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {TONE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Deliverables */}
            <div className="space-y-1.5">
              <Label htmlFor="camp-deliverables">
                Deliverables <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="camp-deliverables"
                placeholder="1 dedicated 60s YouTube integration + 2 Instagram Stories"
                value={form.deliverables}
                onChange={(e) => handleFieldChange("deliverables", e.target.value)}
                className={fieldErrors.deliverables ? "border-rose-500 focus-visible:ring-rose-500" : ""}
              />
              {fieldErrors.deliverables && <p className="text-xs text-rose-600">{fieldErrors.deliverables}</p>}
            </div>

            {/* Compensation Terms */}
            <div className="space-y-1.5">
              <Label htmlFor="camp-comp">
                Budget / Compensation Offer <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="camp-comp"
                placeholder="$500 flat fee + 15% affiliate commission + free product kit"
                value={form.compensation_terms}
                onChange={(e) => handleFieldChange("compensation_terms", e.target.value)}
                className={fieldErrors.compensation_terms ? "border-rose-500 focus-visible:ring-rose-500" : ""}
              />
              {fieldErrors.compensation_terms && (
                <p className="text-xs text-rose-600">{fieldErrors.compensation_terms}</p>
              )}
            </div>

            </div>

            <DialogFooter className="px-6 py-4 border-t border-border/60 bg-background shrink-0">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Save Campaign
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
