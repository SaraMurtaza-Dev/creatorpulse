"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Target,
  SlidersHorizontal,
  RotateCcw,
  CheckCircle2,
  UserPlus,
  Loader2,
  Zap,
  Globe,
  Mail,
  AlertCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Megaphone,
  ArrowUpDown,
  Youtube,
  Link2,
  Eye,
  PlayCircle,
  AlertTriangle,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  assignCreatorsToCampaign,
  enrichWebProfileUrl,
  enrichYouTubeCreators,
  fetchCampaigns,
  fetchCreatorDetail,
  runBrandFitScore,
  searchDiscoveryCreators,
} from "@/lib/api";
import { useAiTasks } from "@/components/dashboard/ai-task-context";
import {
  BrandFitScoreOut,
  CampaignOut,
  DiscoveryCreator,
  DiscoveryCreatorDetail,
  DiscoverySearchResponse,
  YouTubeEnrichResponse,
} from "@/lib/schemas";

const PAGE_SIZE = 25;

function formatFollowers(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(count);
}

export default function TargetingClientPage() {
  const searchParams = useSearchParams();
  const campaignIdFromUrl = searchParams.get("campaignId");

  // Active campaigns for assignment
  const [campaigns, setCampaigns] = useState<CampaignOut[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | "">("");

  // Multi-criteria filters (FR-05 / UC-05)
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState<string>("");
  const [niche, setNiche] = useState<string>("");
  const [minFollowers, setMinFollowers] = useState<string>("");
  const [maxFollowers, setMaxFollowers] = useState<string>("");
  const [minEngagement, setMinEngagement] = useState<string>("");
  const [country, setCountry] = useState<string>("");
  const [minBrandFit, setMinBrandFit] = useState<string>("");
  const [sortBy, setSortBy] = useState<"engagement_desc" | "followers_desc" | "brand_fit_desc" | "newest">("engagement_desc");
  const [offset, setOffset] = useState(0);

  // Results state
  const [data, setData] = useState<DiscoverySearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [assigning, setAssigning] = useState(false);

  // FR-06: Live Enrich Modal (YouTube Data API v3 & Web/Linktree Parser)
  const [enrichOpen, setEnrichOpen] = useState(false);
  const [enrichTab, setEnrichTab] = useState<"youtube" | "web">("youtube");
  const [ytQuery, setYtQuery] = useState("");
  const [ytMaxResults, setYtMaxResults] = useState<number>(50);
  const [ytLoading, setYtLoading] = useState(false);
  const [ytResult, setYtResult] = useState<YouTubeEnrichResponse | null>(null);
  const [webUrl, setWebUrl] = useState("");
  const [webNiche, setWebNiche] = useState("");
  const [webLoading, setWebLoading] = useState(false);

  // FR-06: Enriched Creator Profile Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [activeCreator, setActiveCreator] = useState<DiscoveryCreatorDetail | null>(null);

  // FR-07: AI Brand-Fit & Authenticity Scoring state
  const { startBrandFitBatchJob } = useAiTasks();
  const [scoringSingle, setScoringSingle] = useState(false);
  const [scoringBatch, setScoringBatch] = useState(false);
  const [scorecardResult, setScorecardResult] = useState<BrandFitScoreOut | null>(null);
  const [scoreError, setScoreError] = useState<string | null>(null);

  // Load active campaigns on mount
  useEffect(() => {
    fetchCampaigns({ status: "active" })
      .then((list: CampaignOut[]) => {
        setCampaigns(list);
        if (campaignIdFromUrl) {
          const parsed = Number(campaignIdFromUrl);
          if (!Number.isNaN(parsed) && list.some((c) => c.id === parsed)) {
            setSelectedCampaignId(parsed);
            return;
          }
        }
        if (list.length > 0) {
          setSelectedCampaignId(list[0].id);
        }
      })
      .catch(() => {});
  }, [campaignIdFromUrl]);

  const runSearch = useCallback(
    async (overrideOffset?: number) => {
      setLoading(true);
      try {
        const res: DiscoverySearchResponse = await searchDiscoveryCreators({
          q: q.trim() || undefined,
          platform: platform || undefined,
          niche: niche || undefined,
          min_followers: minFollowers !== "" ? Number(minFollowers) : undefined,
          max_followers: maxFollowers !== "" ? Number(maxFollowers) : undefined,
          min_engagement: minEngagement !== "" ? Number(minEngagement) : undefined,
          country: country || undefined,
          min_brand_fit: minBrandFit !== "" ? Number(minBrandFit) : undefined,
          sort_by: sortBy,
          campaign_id: selectedCampaignId !== "" ? Number(selectedCampaignId) : undefined,
          limit: PAGE_SIZE,
          offset: overrideOffset !== undefined ? overrideOffset : offset,
        });
        setData(res);
        setSelectedIds([]);
      } catch (err: any) {
        toast.error(err.message || "Failed to search creators");
      } finally {
        setLoading(false);
      }
    },
    [q, platform, niche, minFollowers, maxFollowers, minEngagement, country, minBrandFit, sortBy, selectedCampaignId, offset]
  );

  useEffect(() => {
    runSearch();
  }, [platform, niche, country, minBrandFit, sortBy, selectedCampaignId, offset]);

  const handleClearFilters = () => {
    setQ("");
    setPlatform("");
    setNiche("");
    setMinFollowers("");
    setMaxFollowers("");
    setMinEngagement("");
    setCountry("");
    setMinBrandFit("");
    setSortBy("engagement_desc");
    setOffset(0);
    // Trigger fresh search with cleared defaults
    setTimeout(() => {
      searchDiscoveryCreators({
        sort_by: "engagement_desc",
        campaign_id: selectedCampaignId !== "" ? Number(selectedCampaignId) : undefined,
        limit: PAGE_SIZE,
        offset: 0,
      })
        .then((res) => {
          setData(res);
          setSelectedIds([]);
        })
        .catch(() => {});
    }, 0);
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const items: DiscoveryCreator[] = data?.items || [];
  const allOnPageSelected = items.length > 0 && items.every((c) => selectedIds.includes(c.id));

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((c) => c.id));
    }
  };

  const handleAssign = async (creatorIds: number[]) => {
    if (selectedCampaignId === "") {
      toast.error("Please select or create an active campaign first.");
      return;
    }
    if (creatorIds.length === 0) return;

    setAssigning(true);
    try {
      const res = await assignCreatorsToCampaign(Number(selectedCampaignId), creatorIds);
      toast.success(res.message);
      await runSearch();
    } catch (err: any) {
      toast.error(err.message || "Failed to assign creators");
    } finally {
      setAssigning(false);
    }
  };

  const openCreatorDrawer = async (creatorId: number, preloaded?: DiscoveryCreatorDetail) => {
    setDrawerOpen(true);
    setScorecardResult(null);
    setScoreError(null);
    if (preloaded) {
      setActiveCreator(preloaded);
      return;
    }
    setDrawerLoading(true);
    try {
      const detail: DiscoveryCreatorDetail = await fetchCreatorDetail(
        creatorId,
        selectedCampaignId !== "" ? Number(selectedCampaignId) : undefined
      );
      setActiveCreator(detail);
    } catch (err: any) {
      toast.error(err.message || "Failed to load creator profile");
      setDrawerOpen(false);
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleRunSingleBrandFit = async (creatorId: number) => {
    if (selectedCampaignId === "") {
      toast.error("Select or create an active Brand Campaign first.");
      return;
    }
    setScoringSingle(true);
    setScoreError(null);
    try {
      const res: BrandFitScoreOut = await runBrandFitScore(Number(selectedCampaignId), creatorId);
      setScorecardResult(res);
      setActiveCreator((prev) =>
        prev
          ? {
              ...prev,
              brand_fit_score: res.brand_fit_score,
              authenticity_rating: res.authenticity_rating,
              alignment_pros: res.alignment_pros,
              risk_flags: res.risk_flags,
              brand_fit_summary: res.summary,
              assigned_stage: prev.assigned_stage || "Assigned",
            }
          : prev
      );
      toast.success(`Brand-Fit Score: ${res.brand_fit_score}% (${res.authenticity_rating} authenticity)`);
      await runSearch();
    } catch (err: any) {
      const msg = err.message || "AI Brand-Fit analysis failed. Please retry.";
      setScoreError(msg);
      toast.error(msg);
    } finally {
      setScoringSingle(false);
    }
  };

  const handleRunBatchBrandFit = async () => {
    if (selectedCampaignId === "") {
      toast.error("Select or create an active Brand Campaign first.");
      return;
    }
    if (selectedIds.length === 0) return;
    if (selectedIds.length > 10) {
      toast.error("Batch AI Brand-Fit supports up to 10 creators at a time (UC-07).");
      return;
    }
    setScoringBatch(true);
    try {
      await startBrandFitBatchJob(Number(selectedCampaignId), selectedIds, () => {
        runSearch();
      });
      setSelectedIds([]);
    } finally {
      setScoringBatch(false);
    }
  };

  const handleYouTubeEnrich = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ytQuery.trim().length < 2) {
      toast.error("Enter a YouTube @handle, channel URL, or topic keyword.");
      return;
    }
    setYtLoading(true);
    setYtResult(null);
    try {
      const res: YouTubeEnrichResponse = await enrichYouTubeCreators(ytQuery.trim(), ytMaxResults);
      setYtResult(res);
      if (res.source === "youtube_api") {
        toast.success(`Live enriched ${res.enriched_count} YouTube creator(s) with recent video metrics.`);
        await runSearch();
      } else {
        toast.info("Showing cached database records (YouTube API fallback).");
      }
    } catch (err: any) {
      toast.error(err.message || "YouTube enrichment failed");
    } finally {
      setYtLoading(false);
    }
  };

  const handleWebEnrich = async (e: React.FormEvent) => {
    e.preventDefault();
    if (webUrl.trim().length < 4) {
      toast.error("Paste a public social or Linktree URL.");
      return;
    }
    setWebLoading(true);
    try {
      const res = await enrichWebProfileUrl(webUrl.trim(), webNiche.trim() || undefined);
      toast.success(res.message);
      setEnrichOpen(false);
      setWebUrl("");
      setWebNiche("");
      await runSearch();
      openCreatorDrawer(res.creator.id, res.creator);
    } catch (err: any) {
      toast.error(err.message || "Web profile parsing failed");
    } finally {
      setWebLoading(false);
    }
  };

  const hasActiveFilters = Boolean(
    q.trim() || platform || niche || minFollowers || maxFollowers || minEngagement || country || minBrandFit
  );

  const total = data?.total || 0;
  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + PAGE_SIZE, total);

  return (
    <div className="w-full space-y-6">
      {/* Header + Active Campaign Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Target className="w-7 h-7 text-primary shrink-0" />
            Creator Discovery Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Filter indexed YouTube, Instagram, and TikTok creators and assign matches to an active Brand Campaign.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            onClick={() => {
              setYtResult(null);
              setEnrichOpen(true);
            }}
            className="h-10 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm shrink-0"
          >
            <Youtube className="w-4 h-4" />
            Live Enrich / Search YouTube
          </Button>

          <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-3 py-1.5 shadow-sm shrink-0">
            <Megaphone className="w-4 h-4 text-primary shrink-0" />
            <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Target Campaign:</span>
            {campaigns.length > 0 ? (
              <select
                aria-label="Target active campaign"
                value={selectedCampaignId}
                onChange={(e) => {
                  setSelectedCampaignId(e.target.value ? Number(e.target.value) : "");
                  setOffset(0);
                }}
                className="h-8 rounded-md border border-input bg-background px-2.5 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 max-w-[200px]"
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.pipeline?.total || 0})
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
      </div>

      {/* Multi-Criteria Filter Panel */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3 flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-primary" />
              Multi-Criteria Filters
            </CardTitle>
            <CardDescription className="text-xs">
              Indexed search across platform, niche, follower range, engagement %, country, and AI Brand-Fit Score.
            </CardDescription>
          </div>
          {hasActiveFilters && (
            <Button size="sm" variant="ghost" onClick={handleClearFilters} className="gap-1.5 text-xs text-muted-foreground hover:text-foreground">
              <RotateCcw className="w-3.5 h-3.5" />
              Clear All Filters
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Row 1: Keyword Search + Platform Pills + Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setOffset(0);
                runSearch(0);
              }}
              className="relative flex-1 min-w-[240px]"
            >
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search @handle, creator name, niche, or bio..."
                className="pl-9 bg-background"
                aria-label="Search creators"
              />
            </form>

            {/* Platform Pills */}
            <div className="flex items-center gap-1.5">
              {[
                { label: "All Platforms", value: "" },
                { label: "YouTube", value: "youtube" },
                { label: "Instagram", value: "instagram" },
                { label: "TikTok", value: "tiktok" },
              ].map((p) => (
                <Button
                  key={p.value || "all"}
                  size="sm"
                  variant={platform === p.value ? "default" : "outline"}
                  onClick={() => {
                    setPlatform(p.value);
                    setOffset(0);
                  }}
                  className="h-9 text-xs"
                >
                  {p.label}
                </Button>
              ))}
            </div>

            {/* Sort By (UC-05 Alternative Path) */}
            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground" />
              <select
                aria-label="Sort creators"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as any);
                  setOffset(0);
                }}
                className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="engagement_desc">Highest Engagement %</option>
                <option value="followers_desc">Highest Subscribers / Followers</option>
                <option value="brand_fit_desc">Highest Brand-Fit Score</option>
                <option value="newest">Newest Indexed</option>
              </select>
            </div>
          </div>

          {/* Row 2: Niche, Country, Follower Range, Min Engagement %, Min Brand-Fit + Apply */}
          <div className="flex flex-col xl:flex-row xl:items-center gap-2.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 flex-1 min-w-0">
              {/* Niche */}
              <select
                aria-label="Filter by niche"
                value={niche}
                onChange={(e) => {
                  setNiche(e.target.value);
                  setOffset(0);
                }}
                className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">All Niches</option>
                {(data?.facets.niches || []).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>

              {/* Country */}
              <select
                aria-label="Filter by country"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setOffset(0);
                }}
                className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">All Countries</option>
                {(data?.facets.countries || []).map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
              </select>

              {/* Min Followers */}
              <Input
                type="number"
                min={0}
                placeholder="Min Followers"
                value={minFollowers}
                onChange={(e) => setMinFollowers(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runSearch(0)}
                className="h-9 w-full min-w-0 text-xs bg-background"
                aria-label="Minimum followers"
              />

              {/* Max Followers */}
              <Input
                type="number"
                min={0}
                placeholder="Max Followers"
                value={maxFollowers}
                onChange={(e) => setMaxFollowers(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runSearch(0)}
                className="h-9 w-full min-w-0 text-xs bg-background"
                aria-label="Maximum followers"
              />

              {/* Min Engagement % */}
              <Input
                type="number"
                min={0}
                max={100}
                step="0.5"
                placeholder="Min ER %"
                value={minEngagement}
                onChange={(e) => setMinEngagement(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runSearch(0)}
                className="h-9 w-full min-w-0 text-xs bg-background"
                aria-label="Minimum engagement rate"
              />

              {/* Min Brand-Fit Score */}
              <select
                aria-label="Minimum AI Brand-Fit Score"
                value={minBrandFit}
                onChange={(e) => {
                  setMinBrandFit(e.target.value);
                  setOffset(0);
                }}
                className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">Any Brand-Fit</option>
                <option value="60">Brand-Fit ≥ 60%</option>
                <option value="75">Brand-Fit ≥ 75%</option>
                <option value="85">Brand-Fit ≥ 85%</option>
              </select>
            </div>

            <Button
              size="sm"
              onClick={() => {
                setOffset(0);
                runSearch(0);
              }}
              className="h-9 px-5 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold xl:w-auto self-end xl:self-auto"
            >
              Apply Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Assignment Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <span>{selectedIds.length} creator(s) selected</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])} className="text-xs">
              Clear Selection
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={scoringBatch || selectedCampaignId === "" || selectedIds.length > 10}
              onClick={handleRunBatchBrandFit}
              className="gap-1.5 text-xs border-primary/40 text-primary hover:bg-primary/10"
              title={selectedIds.length > 10 ? "Select up to 10 creators for batch Brand-Fit scoring" : "Run AI Brand-Fit analysis on selected creators"}
            >
              {scoringBatch ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Run AI Brand-Fit ({Math.min(selectedIds.length, 10)})
            </Button>
            <Button
              size="sm"
              disabled={assigning || selectedCampaignId === ""}
              onClick={() => handleAssign(selectedIds)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 text-xs"
            >
              {assigning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
              Assign to Campaign
            </Button>
          </div>
        </div>
      )}

      {/* Results Table Card */}
      <Card className="border-border shadow-sm">
        <CardHeader className="py-3.5 flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border/60">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-foreground">
              {total.toLocaleString()} matching creator{total === 1 ? "" : "s"}
            </span>
            {data && (
              <Badge variant="outline" className="gap-1 text-[11px] font-mono text-emerald-700 border-emerald-200 bg-emerald-50">
                <Zap className="w-3 h-3" />
                {data.query_ms} ms
              </Badge>
            )}
          </div>

          {/* Pagination */}
          {total > PAGE_SIZE && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>
                {pageStart}–{pageEnd} of {total.toLocaleString()}
              </span>
              <Button
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0"
                disabled={offset === 0 || loading}
                onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0"
                disabled={offset + PAGE_SIZE >= total || loading}
                onClick={() => setOffset(offset + PAGE_SIZE)}
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Querying indexed creator directory...
            </div>
          ) : items.length === 0 ? (
            /* UC-05 Exception: No matching creators found */
            <div className="py-16 px-4 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <Search className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-foreground">No matching creators found</h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                No creators matched your current filter combination. Try broadening your follower range, lowering the minimum engagement rate, or clearing filters.
              </p>
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button variant="outline" onClick={handleClearFilters} className="gap-1.5">
                  <RotateCcw className="w-4 h-4" />
                  Clear All Filters
                </Button>
                <Link href="/dashboard/import">
                  <Button variant="ghost" className="text-primary">
                    Import Creator CSV
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-left text-xs text-muted-foreground">
                    <th className="py-3 px-4 w-10">
                      <Checkbox
                        checked={allOnPageSelected}
                        onCheckedChange={toggleSelectAll}
                        aria-label="Select all creators on page"
                      />
                    </th>
                    <th className="py-3 pr-4 font-semibold">Creator &amp; Handle</th>
                    <th className="py-3 pr-4 font-semibold">Platform</th>
                    <th className="py-3 pr-4 font-semibold">Niche</th>
                    <th className="py-3 pr-4 font-semibold">Followers</th>
                    <th className="py-3 pr-4 font-semibold">ER %</th>
                    <th className="py-3 pr-4 font-semibold">Country</th>
                    <th className="py-3 pr-4 font-semibold">Brand-Fit</th>
                    <th className="py-3 pr-4 font-semibold">Stage</th>
                    <th className="py-3 pr-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {items.map((c) => {
                    const isChecked = selectedIds.includes(c.id);
                    return (
                      <tr key={c.id} className={`hover:bg-muted/25 ${isChecked ? "bg-primary/[0.04]" : ""}`}>
                        <td className="py-3 px-4">
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => toggleSelect(c.id)}
                            aria-label={`Select ${c.name}`}
                          />
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-foreground flex items-center gap-1.5">
                            {c.name}
                            {c.social_url && (
                              <a
                                href={c.social_url.startsWith("http") ? c.social_url : `https://${c.social_url}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-muted-foreground hover:text-primary"
                                aria-label={`Open ${c.name} profile`}
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-mono text-primary font-medium">{c.handle || "—"}</span>
                            {c.email ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700" title={c.email}>
                                <Mail className="w-3 h-3" /> Email
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-600" title="No email on file (flagged at outreach)">
                                <AlertCircle className="w-3 h-3" /> No email
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <Badge variant="outline" className="capitalize text-xs">
                            {c.platform_name || c.platform}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 text-xs">{c.niche || "—"}</td>
                        <td className="py-3 pr-4 font-mono text-xs font-semibold">{formatFollowers(c.followers)}</td>
                        <td className="py-3 pr-4 font-mono text-xs font-semibold text-emerald-700">
                          {c.engagement_rate.toFixed(1)}%
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          <span className="inline-flex items-center gap-1">
                            <Globe className="w-3 h-3 text-muted-foreground" />
                            {c.country || "—"}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          {c.brand_fit_score !== null && c.brand_fit_score !== undefined ? (
                            <Badge
                              variant="outline"
                              className={`font-mono text-xs gap-1 ${
                                c.brand_fit_score >= 80
                                  ? "bg-primary/10 text-primary border-primary/25"
                                  : c.brand_fit_score >= 65
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              <Sparkles className="w-3 h-3" />
                              {c.brand_fit_score}%
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">Unscored</span>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          {c.assigned_stage ? (
                            <Badge className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 text-xs">
                              {c.assigned_stage}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-right whitespace-nowrap space-x-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openCreatorDrawer(c.id)}
                            className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
                            title="Inspect enriched creator profile & recent videos"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect
                          </Button>
                          {c.assigned_stage ? (
                            <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              In Pipeline
                            </span>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={assigning || selectedCampaignId === ""}
                              onClick={() => handleAssign([c.id])}
                              className="h-7 text-xs gap-1 hover:border-primary hover:text-primary"
                            >
                              <UserPlus className="w-3 h-3" />
                              Assign
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* FR-06: Live Enrich / Search YouTube & Web Parser Modal */}
      <Dialog open={enrichOpen} onOpenChange={setEnrichOpen}>
        <DialogContent className="sm:max-w-[620px] max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Youtube className="w-5 h-5 text-primary" />
              Live Creator Enrichment
            </DialogTitle>
            <DialogDescription>
              Fetch live YouTube channel stats &amp; recent 5–10 video metrics via YouTube Data API v3, or parse a public Linktree / bio URL.
            </DialogDescription>
          </DialogHeader>

          {/* Mode Tabs */}
          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant={enrichTab === "youtube" ? "default" : "outline"}
              onClick={() => setEnrichTab("youtube")}
              className="gap-1.5"
            >
              <Youtube className="w-4 h-4" />
              YouTube Data API v3
            </Button>
            <Button
              type="button"
              size="sm"
              variant={enrichTab === "web" ? "default" : "outline"}
              onClick={() => setEnrichTab("web")}
              className="gap-1.5"
            >
              <Link2 className="w-4 h-4" />
              Web / Linktree URL Parser
            </Button>
          </div>

          {enrichTab === "youtube" ? (
            <div className="space-y-4 pt-2">
              <form onSubmit={handleYouTubeEnrich} className="flex flex-wrap sm:flex-nowrap gap-2">
                <Input
                  value={ytQuery}
                  onChange={(e) => setYtQuery(e.target.value)}
                  placeholder="Enter @handle (e.g. @mkbhd), YouTube URL, or topic keyword..."
                  disabled={ytLoading}
                  className="flex-1 min-w-[200px]"
                />
                <select
                  aria-label="Max YouTube channels to fetch"
                  value={ytMaxResults}
                  onChange={(e) => setYtMaxResults(Number(e.target.value))}
                  disabled={ytLoading}
                  className="h-10 rounded-md border border-input bg-background px-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value={10}>10 channels</option>
                  <option value={25}>25 channels</option>
                  <option value={50}>50 channels</option>
                </select>
                <Button type="submit" disabled={ytLoading} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                  {ytLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Enrich
                </Button>
              </form>

              {ytResult?.warning && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Cached Database Fallback (NFR-03)</p>
                    <p className="mt-0.5">{ytResult.warning}</p>
                  </div>
                </div>
              )}

              {ytResult && ytResult.creators.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">
                    {ytResult.source === "youtube_api" ? "Live Enriched Channels" : "Matching Cached Creators"} ({ytResult.creators.length})
                  </p>
                  <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                    {ytResult.creators.map((c) => (
                      <div key={c.id} className="p-3 flex items-center justify-between gap-3 bg-card hover:bg-muted/20">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">{c.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {c.handle} · {formatFollowers(c.followers)} subs · {c.engagement_rate.toFixed(1)}% ER · {c.recent_videos.length} recent videos
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEnrichOpen(false);
                            openCreatorDrawer(c.id, c);
                          }}
                          className="shrink-0 h-8 text-xs gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Drawer
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleWebEnrich} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="web-url">Public Social / Linktree URL</Label>
                <Input
                  id="web-url"
                  type="url"
                  placeholder="https://linktr.ee/creator_handle"
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  disabled={webLoading}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="web-niche">Niche Category (Optional)</Label>
                <Input
                  id="web-niche"
                  placeholder="e.g. Clean Skincare, Tech & SaaS"
                  value={webNiche}
                  onChange={(e) => setWebNiche(e.target.value)}
                  disabled={webLoading}
                />
              </div>
              <Button type="submit" disabled={webLoading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                {webLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                Parse &amp; Save Creator Bio
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* FR-06: Enriched Creator Intelligence Drawer */}
      <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DialogContent className="sm:max-w-[640px] max-h-[88vh] overflow-y-auto">
          {drawerLoading || !activeCreator ? (
            <>
              <DialogHeader>
                <DialogTitle>Creator Intelligence Profile</DialogTitle>
                <DialogDescription>Fetching channel statistics and recent video metrics...</DialogDescription>
              </DialogHeader>
              <div className="py-12 flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" />
                Loading enriched creator intelligence...
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-xl">{activeCreator.name}</DialogTitle>
                  <Badge variant="outline" className="capitalize">
                    {activeCreator.platform_name || activeCreator.platform}
                  </Badge>
                  <Badge variant="secondary" className="text-[11px] font-mono">
                    {activeCreator.source === "youtube_api"
                      ? "YouTube API v3"
                      : activeCreator.source === "web_parser"
                      ? "Web Bio Parser"
                      : activeCreator.source}
                  </Badge>
                </div>
                <DialogDescription className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="font-mono text-primary font-semibold">{activeCreator.handle}</span>
                  {activeCreator.country && (
                    <span className="inline-flex items-center gap-1 text-xs">
                      <Globe className="w-3.5 h-3.5" /> {activeCreator.country}
                    </span>
                  )}
                  {activeCreator.social_url && (
                    <a
                      href={activeCreator.social_url.startsWith("http") ? activeCreator.social_url : `https://${activeCreator.social_url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      Open Channel <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 pt-2">
                {/* Key Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-border bg-muted/25 p-3">
                    <p className="text-xs text-muted-foreground">Subscribers / Followers</p>
                    <p className="text-lg font-bold font-mono mt-0.5">{formatFollowers(activeCreator.followers)}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/25 p-3">
                    <p className="text-xs text-muted-foreground">Engagement Rate</p>
                    <p className="text-lg font-bold font-mono text-emerald-700 mt-0.5">
                      {activeCreator.engagement_rate.toFixed(1)}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/25 p-3">
                    <p className="text-xs text-muted-foreground">Public Contact Email</p>
                    <p className="text-xs font-medium mt-1 truncate" title={activeCreator.email || "Not listed"}>
                      {activeCreator.email || "Not publicly listed"}
                    </p>
                  </div>
                </div>

                {/* FR-07: Visual AI Brand-Fit & Authenticity Scorecard */}
                <div className="rounded-2xl border border-primary/20 bg-primary/[0.03] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <h3 className="text-sm font-bold text-foreground">AI Brand-Fit &amp; Authenticity Scorecard</h3>
                    </div>
                    <Button
                      size="sm"
                      disabled={scoringSingle || selectedCampaignId === ""}
                      onClick={() => handleRunSingleBrandFit(activeCreator.id)}
                      className="h-8 text-xs gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      {scoringSingle ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Evaluating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          {activeCreator.brand_fit_score !== null && activeCreator.brand_fit_score !== undefined
                            ? "Re-run Brand-Fit"
                            : "Run AI Brand-Fit Analysis"}
                        </>
                      )}
                    </Button>
                  </div>

                  {scoreError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 flex items-center justify-between gap-2 text-xs text-rose-800">
                      <span>{scoreError}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRunSingleBrandFit(activeCreator.id)}
                        className="h-7 text-xs bg-white border-rose-300 text-rose-700"
                      >
                        Retry
                      </Button>
                    </div>
                  )}

                  {scorecardResult?.warning && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] text-amber-900">
                      {scorecardResult.warning}
                    </div>
                  )}

                  {activeCreator.brand_fit_score !== null && activeCreator.brand_fit_score !== undefined ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-4">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-black text-primary font-mono">
                            {activeCreator.brand_fit_score}%
                          </span>
                          <span className="text-xs text-muted-foreground">fit</span>
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary transition-all duration-500"
                              style={{ width: `${Math.min(100, Math.max(0, activeCreator.brand_fit_score))}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-muted-foreground">
                              Estimated Authenticity:{" "}
                              <strong className="text-foreground">
                                {activeCreator.authenticity_rating || "Medium"}
                              </strong>
                            </span>
                            {scorecardResult && (
                              <Badge variant="outline" className="text-[10px] font-mono">
                                {scorecardResult.evaluation_mode === "llm" ? "OpenAI LLM" : "Rubric Fallback"}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {(scorecardResult?.summary || activeCreator.brand_fit_summary) && (
                        <p className="text-xs text-foreground/90 leading-relaxed">
                          {scorecardResult?.summary || activeCreator.brand_fit_summary}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {activeCreator.alignment_pros && activeCreator.alignment_pros.length > 0 && (
                          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3 space-y-1.5">
                            <p className="font-semibold text-emerald-800">Alignment Pros</p>
                            <ul className="space-y-1 text-emerald-900">
                              {activeCreator.alignment_pros.map((pro, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{pro}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {activeCreator.risk_flags && activeCreator.risk_flags.length > 0 && (
                          <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3 space-y-1.5">
                            <p className="font-semibold text-amber-900">Risk Flags &amp; Watch-Outs</p>
                            <ul className="space-y-1 text-amber-950">
                              {activeCreator.risk_flags.map((flag, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                                  <span>{flag}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {selectedCampaignId === ""
                        ? "Create an active Brand Campaign first, then run AI Brand-Fit Analysis to score this creator."
                        : "Not yet evaluated against the selected campaign. Click 'Run AI Brand-Fit Analysis' above to compute Brand-Fit Score, Authenticity rating, pros, and risk flags."}
                    </p>
                  )}
                </div>

                {/* Bio */}
                {activeCreator.bio && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Channel Bio</h3>
                    <p className="text-sm text-foreground bg-muted/20 rounded-xl p-3.5 border border-border/60 whitespace-pre-line leading-relaxed">
                      {activeCreator.bio}
                    </p>
                  </div>
                )}

                {/* Recent 5–10 Videos */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <PlayCircle className="w-4 h-4 text-primary" />
                    Recent Videos &amp; View Metrics ({activeCreator.recent_videos.length})
                  </h3>
                  {activeCreator.recent_videos.length === 0 ? (
                    <div className="text-xs text-muted-foreground bg-muted/20 rounded-xl p-4 border border-dashed border-border">
                      No recent video titles cached yet. Use <strong>Live Enrich / Search YouTube</strong> with an active YouTube Data API v3 key to fetch this creator&apos;s latest 5–10 videos.
                    </div>
                  ) : (
                    <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                      {activeCreator.recent_videos.map((v, idx) => (
                        <div key={v.video_id || idx} className="p-3 bg-card hover:bg-muted/20 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            {v.url ? (
                              <a
                                href={v.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-foreground hover:text-primary line-clamp-1"
                              >
                                {v.title}
                              </a>
                            ) : (
                              <p className="text-sm font-medium text-foreground line-clamp-1">{v.title}</p>
                            )}
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5 font-mono">
                              <span className="inline-flex items-center gap-1">
                                <Eye className="w-3 h-3" /> {v.views.toLocaleString()} views
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <ThumbsUp className="w-3 h-3" /> {v.likes.toLocaleString()} likes
                              </span>
                            </div>
                          </div>
                          {v.url && (
                            <a
                              href={v.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-muted-foreground hover:text-primary shrink-0"
                              aria-label={`Watch ${v.title}`}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
