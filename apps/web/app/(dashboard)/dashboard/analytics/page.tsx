"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    BarChart3,
    TrendingUp,
    Users,
    Mail,
    Zap,
    Target,
    Activity,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    ArrowUpRight,
    ArrowDownRight,
    Filter,
    Calendar,
    MousePointer2,
    MessageSquare,
    Info,
    RefreshCw,
    Search,
    Flame,
    Eye,
    Clock,
    Send,
    Inbox,
    ChevronRight,
    Globe,
    CircleDot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell,
    PieChart,
    Pie,
    LineChart,
    Line
} from "recharts";
import { cn } from "@/lib/utils";

import { fetchAnalytics } from "@/lib/api";
import { useRouter } from "next/navigation";




export default function AnalyticsPage() {
    const [isMounted, setIsMounted] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [timeRange, setTimeRange] = useState("30d");
    const router = useRouter();


    const loadAnalytics = async () => {
        setIsLoading(true);

        try {
            const data = await fetchAnalytics(timeRange);
            setStats(data);
        } catch (error) {
            console.error("Failed to load analytics", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setIsMounted(true);
        loadAnalytics();
    }, [timeRange]);

    const kpiMetrics = stats ? [
        { label: "Total Campaigns", value: (stats.kpi.total_campaigns || 0).toLocaleString(), change: "", trend: "up", icon: Target, color: "primary" },
        { label: "Emails", value: stats.funnel_data[1].value.toLocaleString(), change: "", trend: "up", icon: Mail, color: "primary" },
        { label: "Replies", value: stats.funnel_data[3].value.toLocaleString(), change: "", trend: "up", icon: MessageSquare, color: "secondary" },
        { label: "Hot", value: stats.kpi.positive_replies.toLocaleString(), change: "", trend: "up", icon: Flame, color: "orange" },
    ] : [];

    // Calculate CVR (Deals / Creators) dynamically
    const cvr = stats && stats.funnel_data && stats.funnel_data.length > 0 && stats.funnel_data[0].value > 0
        ? Math.round((stats.funnel_data[stats.funnel_data.length - 1].value / stats.funnel_data[0].value) * 100)
        : 0;

    if (!isMounted) return null;

    return (
        <div className="space-y-5 pb-8">
            {/* Ultra-Compact Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20">
                        <BarChart3 className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black tracking-tight">Analytics</h1>
                        <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-[0.15em]">Recruiting Intelligence</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-[9px] font-bold uppercase tracking-wide rounded-lg gap-1.5"
                        onClick={() => setTimeRange(timeRange === "30d" ? "7d" : "30d")}
                    >
                        <Calendar className="w-3 h-3" />
                        {timeRange.toUpperCase()}
                    </Button>
                    <Button
                        size="sm"
                        className="h-7 px-3 text-[9px] font-bold uppercase tracking-wide rounded-lg gap-1.5 shadow-md shadow-primary/10"
                        onClick={loadAnalytics}
                        disabled={isLoading}
                    >
                        <RefreshCw className={cn("w-3 h-3", isLoading && "animate-spin")} />
                        Sync
                    </Button>
                </div>
            </div>

            {isLoading && (
                <div className="flex items-center justify-center p-12">
                    <p className="text-muted-foreground text-sm font-bold">Loading analytics...</p>
                </div>
            )}

            {!isLoading && stats && (
                <>

                    {/* KPI Grid - 4 Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {kpiMetrics.map((metric, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Card className="border-none bg-card/60 hover:bg-card/80 backdrop-blur-sm shadow-sm transition-all rounded-xl overflow-hidden cursor-pointer group h-full">
                                    <CardContent className="p-4 flex flex-col justify-between h-full">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className={cn(
                                                "w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:scale-110",
                                                metric.color === "primary" && "bg-primary/10 text-primary",
                                                metric.color === "secondary" && "bg-secondary/10 text-secondary",
                                                metric.color === "accent" && "bg-accent/10 text-accent",
                                                metric.color === "emerald" && "bg-emerald-500/10 text-emerald-500",
                                                metric.color === "orange" && "bg-orange-500/10 text-orange-500"
                                            )}>
                                                <metric.icon className="w-4 h-4" />
                                            </div>
                                            {metric.change && (
                                                <Badge variant="secondary" className="h-5 px-1.5 text-[9px] font-bold">
                                                    {metric.change}
                                                </Badge>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-2xl font-black tabular-nums tracking-tight">{metric.value}</p>
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-1">{metric.label}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Left Column (2/3): Chart + Campaigns */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* Chart Section */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                            >
                                <Card className="border-none bg-card/60 backdrop-blur-md shadow-sm rounded-2xl overflow-hidden">
                                    <div className="px-6 py-4 border-b border-border/5 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <TrendingUp className="w-4 h-4 text-primary" />
                                            <span className="text-xs font-bold uppercase tracking-wider text-foreground/80">Growth Trends</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-2 h-2 rounded-full bg-primary" />
                                                <span className="text-[9px] font-bold text-muted-foreground uppercase">Sent</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-2 h-2 rounded-full bg-secondary" />
                                                <span className="text-[9px] font-bold text-muted-foreground uppercase">Replies</span>
                                            </div>
                                        </div>
                                    </div>
                                    <CardContent className="p-4 h-[300px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={stats.outreach_data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.4} />
                                                <XAxis
                                                    dataKey="name"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fontSize: 10, fontWeight: 600, fill: "hsl(var(--muted-foreground))" }}
                                                    dy={10}
                                                />
                                                <YAxis
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fontSize: 10, fontWeight: 600, fill: "hsl(var(--muted-foreground))" }}
                                                />
                                                <Tooltip
                                                    cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 1, strokeDasharray: '4 4' }}
                                                    contentStyle={{
                                                        backgroundColor: "hsl(var(--popover))",
                                                        borderRadius: "8px",
                                                        border: "1px solid hsl(var(--border))",
                                                        fontSize: "11px",
                                                        fontWeight: "600",
                                                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                                                    }}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="sent"
                                                    name="Sent"
                                                    stroke="var(--primary)"
                                                    strokeWidth={2.5}
                                                    dot={false}
                                                    activeDot={false}
                                                    connectNulls={true}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="reply"
                                                    name="Replies"
                                                    stroke="var(--secondary)"
                                                    strokeWidth={2.5}
                                                    dot={false}
                                                    activeDot={false}
                                                    connectNulls={true}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>
                            </motion.div>

                            {/* Campaign Performance */}
                            <motion.div
                                className="space-y-4"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-2">
                                        <Activity className="w-4 h-4 text-primary" />
                                        <span className="text-xs font-bold uppercase tracking-wider text-foreground/80">Active Campaigns</span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 text-[10px] font-bold text-muted-foreground hover:text-primary"
                                        onClick={() => router.push("/dashboard/campaigns")}
                                    >
                                        View All
                                    </Button>
                                </div>

                                <div className="grid gap-3">
                                    {stats.campaign_performance.map((campaign: any, i: number) => (
                                        <Card
                                            key={i}
                                            className="border-none bg-card/60 hover:bg-card/80 transition-all rounded-xl overflow-hidden cursor-pointer group"
                                            onClick={() => router.push(`/dashboard/campaigns?id=${campaign.id}`)}
                                        >
                                            <CardContent className="p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                        <Target className="w-5 h-5 text-primary" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-foreground">{campaign.name}</p>
                                                        <div className="flex items-center gap-3 mt-1">
                                                            <span className="text-[10px] font-semibold text-muted-foreground">{campaign.leads} creators</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-8">
                                                    <div className="text-right hidden sm:block">
                                                        <p className="text-[9px] font-bold uppercase text-muted-foreground/60 mb-0.5">Replies</p>
                                                        <p className="text-lg font-black">{campaign.replies}</p>
                                                    </div>

                                                    <ChevronRight className="w-5 h-5 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </motion.div>

                        </div>

                        {/* Right Column (1/3): Activity Feed */}
                        <div className="lg:col-span-1 space-y-6">
                            <motion.div
                                className="h-full"
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <div className="flex items-center gap-2 px-1 mb-4">
                                    <Zap className="w-4 h-4 text-orange-500" />
                                    <span className="text-xs font-bold uppercase tracking-wider text-foreground/80">Live Activity</span>
                                </div>

                                <Card className="border-none bg-card/60 backdrop-blur-md shadow-sm rounded-2xl overflow-hidden h-[600px] flex flex-col">
                                    <CardContent className="p-0 flex-1 relative">
                                        <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-card/60 to-transparent z-10" />
                                        <ScrollArea className="h-full p-4">
                                            <div className="space-y-4 pr-3">
                                                {stats.recent_activities?.map((activity: any, i: number) => (
                                                    <div key={i} className="flex gap-3 relative pb-4 last:pb-0">
                                                        {i !== stats.recent_activities.length - 1 && (
                                                            <div className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-border/40" />
                                                        )}
                                                        <div className={cn(
                                                            "w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center z-10 border-2 border-card",
                                                            activity.color
                                                        )}>
                                                            {activity.icon_name === "Globe" && <Globe className="w-3.5 h-3.5" />}
                                                            {activity.icon_name === "Rocket" && <Send className="w-3.5 h-3.5" />}
                                                            {activity.icon_name === "BrainCircuit" && <Zap className="w-3.5 h-3.5" />}
                                                            {activity.icon_name === "Calendar" && <Calendar className="w-3.5 h-3.5" />}
                                                            {activity.icon_name === "Lock" && <ShieldCheck className="w-3.5 h-3.5" />}
                                                        </div>
                                                        <div className="pt-0.5">
                                                            <p className="text-[11px] font-medium leading-snug">
                                                                <span className="font-bold text-foreground block mb-0.5">{activity.type}</span>
                                                                <span className="text-muted-foreground">{activity.action}</span>
                                                            </p>
                                                            <p className="text-[9px] font-bold text-muted-foreground/40 mt-1.5">{activity.time}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                                {(!stats.recent_activities || stats.recent_activities.length === 0) && (
                                                    <div className="text-center py-10">
                                                        <Activity className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
                                                        <p className="text-xs text-muted-foreground">No recent activity</p>
                                                    </div>
                                                )}
                                            </div>
                                        </ScrollArea>
                                        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-card/60 to-transparent pointer-events-none" />
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </div>

                    </div>


                </>
            )}
        </div>
    );
}