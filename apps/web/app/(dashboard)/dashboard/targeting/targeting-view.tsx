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
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  assignCreatorsToCampaign,
  fetchCampaigns,
  searchDiscoveryCreators,
} from "@/lib/api";
import { CampaignOut, DiscoveryCreator, DiscoverySearchResponse } from "@/lib/schemas";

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

  const hasActiveFilters = Boolean(
    q.trim() || platform || niche || minFollowers || maxFollowers || minEngagement || country || minBrandFit
  );

  const total = data?.total || 0;
  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + PAGE_SIZE, total);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header + Active Campaign Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Target className="w-7 h-7 text-primary" />
            Creator Discovery Hub
          </h1>
          <p className="text-muted-foreground mt-1">
            Filter indexed YouTube, Instagram, and TikTok creators and assign matches to an active Brand Campaign.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 bg-card border border-border rounded-xl px-3.5 py-2 shadow-sm">
          <Megaphone className="w-4 h-4 text-primary shrink-0" />
          <span className="text-xs font-semibold text-muted-foreground">Target Campaign:</span>
          {campaigns.length > 0 ? (
            <select
              aria-label="Target active campaign"
              value={selectedCampaignId}
              onChange={(e) => {
                setSelectedCampaignId(e.target.value ? Number(e.target.value) : "");
                setOffset(0);
              }}
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 max-w-[240px]"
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

          {/* Row 2: Niche, Country, Follower Range, Min Engagement %, Min Brand-Fit */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* Niche */}
            <select
              aria-label="Filter by niche"
              value={niche}
              onChange={(e) => {
                setNiche(e.target.value);
                setOffset(0);
              }}
              className="h-9 rounded-md border border-input bg-background px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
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
              className="h-9 rounded-md border border-input bg-background px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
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
              className="h-9 text-xs bg-background"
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
              className="h-9 text-xs bg-background"
              aria-label="Maximum followers"
            />

            {/* Min Engagement % */}
            <Input
              type="number"
              min={0}
              max={100}
              step="0.5"
              placeholder="Min ER % (e.g. 3.5)"
              value={minEngagement}
              onChange={(e) => setMinEngagement(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && runSearch(0)}
              className="h-9 text-xs bg-background"
              aria-label="Minimum engagement rate"
            />

            {/* Min Brand-Fit Score */}
            <div className="flex gap-1.5">
              <select
                aria-label="Minimum AI Brand-Fit Score"
                value={minBrandFit}
                onChange={(e) => {
                  setMinBrandFit(e.target.value);
                  setOffset(0);
                }}
                className="h-9 flex-1 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">Any Brand-Fit</option>
                <option value="60">Brand-Fit ≥ 60%</option>
                <option value="75">Brand-Fit ≥ 75%</option>
                <option value="85">Brand-Fit ≥ 85%</option>
              </select>
              <Button
                size="sm"
                onClick={() => {
                  setOffset(0);
                  runSearch(0);
                }}
                className="h-9 px-3 bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
              >
                Apply
              </Button>
            </div>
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
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])} className="text-xs">
              Clear Selection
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
                        <td className="py-3 pr-4 text-right whitespace-nowrap">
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
    </div>
  );
}
