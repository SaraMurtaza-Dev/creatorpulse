"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Users,
  Megaphone,
  Send,
  TrendingUp,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  downloadAnalyticsCsv,
  downloadAnalyticsPdf,
  fetchCampaigns,
  fetchExecutiveAnalytics,
} from "@/lib/api";
import { CampaignOut, ExecutiveAnalyticsOut } from "@/lib/schemas";

const FUNNEL_COLORS = ["#64748B", "#1E37CC", "#4F46E5", "#D97706", "#059669", "#E11D48"];
const SENTIMENT_COLORS: Record<string, string> = {
  Positive: "#059669",
  Neutral: "#64748B",
  Negative: "#E11D48",
};
const PLATFORM_COLORS = ["#1E37CC", "#4F46E5", "#0C132E"];

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

export default function ExecutiveAnalyticsPage() {
  const [campaigns, setCampaigns] = useState<CampaignOut[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | "">("");
  const [data, setData] = useState<ExecutiveAnalyticsOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const loadAnalytics = async (campaignId?: number) => {
    setLoading(true);
    try {
      const res: ExecutiveAnalyticsOut = await fetchExecutiveAnalytics(campaignId);
      setData(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to load executive analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns({ status: "all" })
      .then((list: CampaignOut[]) => setCampaigns(list))
      .catch(() => {});
    loadAnalytics();
  }, []);

  const handleCampaignChange = (value: string) => {
    const cid = value ? Number(value) : "";
    setSelectedCampaignId(cid);
    loadAnalytics(cid === "" ? undefined : Number(cid));
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      const blob = await downloadAnalyticsCsv(
        selectedCampaignId === "" ? undefined : Number(selectedCampaignId)
      );
      triggerBlobDownload(blob, "creatorpulse_campaign_report.csv");
      toast.success("Downloaded CSV campaign & triage report.");
    } catch (err: any) {
      toast.error(err.message || "CSV export failed");
    } finally {
      setExportingCsv(false);
    }
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const blob = await downloadAnalyticsPdf(
        selectedCampaignId === "" ? undefined : Number(selectedCampaignId)
      );
      triggerBlobDownload(blob, "creatorpulse_campaign_report.pdf");
      toast.success("Downloaded PDF executive campaign report.");
    } catch (err: any) {
      toast.error(err.message || "PDF export failed");
    } finally {
      setExportingPdf(false);
    }
  };

  const kpi = data?.kpi;
  const totalSentimentReplies = (data?.sentiment_breakdown || []).reduce((s, x) => s + x.value, 0);

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-primary shrink-0" />
            Executive Analytics &amp; Funnel Reporting
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time creator index totals, CRM funnel conversion metrics, NLP sentiment breakdown, and exportable CSV/PDF reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Filter analytics by campaign"
            value={selectedCampaignId}
            onChange={(e) => handleCampaignChange(e.target.value)}
            className="h-9 rounded-md border border-input bg-card px-3 text-xs font-semibold max-w-[220px]"
          >
            <option value="">All Campaigns</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <Button
            size="sm"
            variant="outline"
            onClick={() => loadAnalytics(selectedCampaignId === "" ? undefined : Number(selectedCampaignId))}
            disabled={loading}
            className="gap-1.5 h-9"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleExportCsv}
            disabled={exportingCsv}
            className="gap-1.5 h-9"
          >
            {exportingCsv ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />}
            Export CSV
          </Button>

          <Button
            size="sm"
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="gap-1.5 h-9 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {exportingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
            Export PDF
          </Button>
        </div>
      </div>

      {loading || !data || !kpi ? (
        <div className="py-20 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          Computing live executive metrics...
        </div>
      ) : (
        <>
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className="border-border shadow-sm">
              <CardContent className="pt-5 pb-4">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-primary" /> Creators Indexed
                </p>
                <p className="text-2xl font-black font-mono mt-1">{kpi.total_creators_indexed.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardContent className="pt-5 pb-4">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5 text-primary" /> Active Campaigns
                </p>
                <p className="text-2xl font-black font-mono mt-1">{kpi.active_campaigns}</p>
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardContent className="pt-5 pb-4">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-primary" /> Contacted / Sent
                </p>
                <p className="text-2xl font-black font-mono mt-1 text-primary">{kpi.total_contacted}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{kpi.emails_sent} email(s) dispatched</p>
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardContent className="pt-5 pb-4">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Reply Rate
                </p>
                <p className="text-2xl font-black font-mono mt-1 text-indigo-700">{kpi.reply_rate.toFixed(1)}%</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{kpi.total_replied} replied</p>
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardContent className="pt-5 pb-4">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Onboarded Deals
                </p>
                <p className="text-2xl font-black font-mono mt-1 text-emerald-700">{kpi.total_onboarded}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{kpi.onboarding_rate.toFixed(1)}% conversion</p>
              </CardContent>
            </Card>
          </div>

          {/* Row 1: CRM Pipeline Funnel + Reply Sentiment Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-7 border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Campaign CRM Pipeline Funnel</CardTitle>
                <CardDescription className="text-xs">
                  Conversion across Assigned → Contacted → Replied → Negotiating → Onboarded (plus Declined).
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[290px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.funnel} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(12,19,46,0.08)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(val: any) => [`${val} creator(s)`, "Count"]}
                      contentStyle={{ borderRadius: 12, fontSize: 12 }}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {data.funnel.map((entry, idx) => (
                        <Cell key={entry.name} fill={FUNNEL_COLORS[idx % FUNNEL_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5 border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Reply Sentiment Breakdown</CardTitle>
                <CardDescription className="text-xs">
                  NLP sentiment distribution across {totalSentimentReplies} triaged creator replies.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {totalSentimentReplies === 0 ? (
                  <div className="h-[250px] flex items-center justify-center text-xs text-muted-foreground text-center px-6">
                    No triaged replies yet. Simulate or receive a reply in Inbox &amp; Triage to populate sentiment charts.
                  </div>
                ) : (
                  <div className="h-[250px] flex flex-col items-center">
                    <ResponsiveContainer width="100%" height="80%">
                      <PieChart>
                        <Pie
                          data={data.sentiment_breakdown}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {data.sentiment_breakdown.map((s) => (
                            <Cell key={s.name} fill={SENTIMENT_COLORS[s.name] || "#1E37CC"} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val: any) => [`${val} reply(ies)`, "Count"]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 text-xs">
                      {data.sentiment_breakdown.map((s) => (
                        <div key={s.name} className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: SENTIMENT_COLORS[s.name] || "#1E37CC" }}
                          />
                          <span className="font-medium">{s.name}:</span>
                          <span className="font-mono text-muted-foreground">
                            {s.value} ({s.percent}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Row 2: Platform Index Distribution + Reply Intent Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-6 border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Indexed Creators by Platform</CardTitle>
                <CardDescription className="text-xs">
                  Real multi-platform creator directory totals (YouTube, Instagram, TikTok).
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.platform_breakdown} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(12,19,46,0.08)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(val: any) => [`${val} creator(s)`, "Indexed"]} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {data.platform_breakdown.map((entry, idx) => (
                        <Cell key={entry.name} fill={PLATFORM_COLORS[idx % PLATFORM_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6 border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Commercial Reply Intent Distribution</CardTitle>
                <CardDescription className="text-xs">
                  Breakdown of Interested, Rate Negotiation, Sample Request, Declined, and Out-of-Office replies.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 pt-1">
                {data.intent_breakdown.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">{item.name}</span>
                      <span className="font-mono text-muted-foreground">
                        {item.value} ({item.percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${Math.min(100, item.percent)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Campaign Performance Breakdown Table */}
          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">Campaign Performance &amp; Pipeline Breakdown</CardTitle>
                <CardDescription className="text-xs">
                  Per-campaign conversion across all 6 CRM stages and average AI Brand-Fit Score.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-[11px] font-mono gap-1">
                <Download className="w-3 h-3" /> Exportable via CSV &amp; PDF
              </Badge>
            </CardHeader>
            <CardContent>
              {data.campaign_performance.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No campaigns found. Create a Brand Campaign to track funnel performance here.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-xs text-muted-foreground">
                        <th className="py-3 pr-4 font-semibold">Campaign</th>
                        <th className="py-3 pr-3 font-semibold">Niche</th>
                        <th className="py-3 pr-3 font-semibold text-center">Assigned</th>
                        <th className="py-3 pr-3 font-semibold text-center">Contacted</th>
                        <th className="py-3 pr-3 font-semibold text-center">Replied</th>
                        <th className="py-3 pr-3 font-semibold text-center">Negotiating</th>
                        <th className="py-3 pr-3 font-semibold text-center">Onboarded</th>
                        <th className="py-3 pr-3 font-semibold text-center">Declined</th>
                        <th className="py-3 text-right font-semibold">Avg Brand-Fit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {data.campaign_performance.map((row) => (
                        <tr key={row.campaign_id} className="hover:bg-muted/25">
                          <td className="py-3 pr-4 font-semibold text-foreground">{row.title}</td>
                          <td className="py-3 pr-3 text-xs text-muted-foreground">{row.target_niche}</td>
                          <td className="py-3 pr-3 text-center font-mono text-xs">{row.assigned}</td>
                          <td className="py-3 pr-3 text-center font-mono text-xs text-primary font-semibold">{row.contacted}</td>
                          <td className="py-3 pr-3 text-center font-mono text-xs text-indigo-700 font-semibold">{row.replied}</td>
                          <td className="py-3 pr-3 text-center font-mono text-xs text-amber-700 font-semibold">{row.negotiating}</td>
                          <td className="py-3 pr-3 text-center font-mono text-xs text-emerald-700 font-bold">{row.onboarded}</td>
                          <td className="py-3 pr-3 text-center font-mono text-xs text-rose-700">{row.declined}</td>
                          <td className="py-3 text-right">
                            {row.avg_brand_fit !== null && row.avg_brand_fit !== undefined ? (
                              <Badge variant="outline" className="font-mono text-xs gap-1 text-primary border-primary/25 bg-primary/5">
                                <Sparkles className="w-3 h-3" />
                                {row.avg_brand_fit}%
                              </Badge>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
