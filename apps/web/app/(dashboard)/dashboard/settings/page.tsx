"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Settings2,
    User,
    Target,
    Wallet,
    Layers,
    Globe,
    Mail,
    Link as LinkIcon,
    ExternalLink,
    Briefcase,
    Pencil,
    ShieldCheck,
    KeyRound,
    Package,
    Sparkles,
    CheckCircle2,
    Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { fetchUser, createBrand } from "@/lib/api";
import { AdminIntegrationsPanel } from "@/components/dashboard/admin-integrations-panel";

const BUDGET_LABELS: Record<string, string> = {
    starter: "$1k – $5k / mo",
    growth: "$5k – $20k / mo",
    scale: "$20k+ / mo",
};

const TIER_LABELS: Record<string, string> = {
    market: "New Market",
    micro: "Micro Creators",
    macro: "Macro Creators",
    mega: "Mega Creators",
};

export default function SettingsPage() {
    const [isMounted, setIsMounted] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [activeTab, setActiveTab] = useState("profile");

    // Editing State
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        website: "",
        industry: "",
        budget: "",
        tier: "",
        summary: "",
        products: "",
        services: "",
    });

    const syncFormFromUser = (userData: any) => {
        if (userData?.brand) {
            setFormData({
                name: userData.brand.name || "",
                website: userData.brand.website || "",
                industry: userData.brand.industry || "",
                budget: userData.brand.budget || "",
                tier: userData.brand.tier || "",
                summary: userData.brand.summary || "",
                products: Array.isArray(userData.brand.products) ? userData.brand.products.join(", ") : "",
                services: Array.isArray(userData.brand.services) ? userData.brand.services.join(", ") : "",
            });
        }
    };

    useEffect(() => {
        setIsMounted(true);
        fetchUser()
            .then((userData) => {
                setUser(userData);
                syncFormFromUser(userData);
            })
            .catch(console.error);
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const payload = {
                ...formData,
                products: formData.products
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                services: formData.services
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
            };

            await createBrand(payload);
            const updatedUser = await fetchUser();
            setUser(updatedUser);
            syncFormFromUser(updatedUser);
            setIsEditing(false);
            toast.success("Brand profile updated");
        } catch (error) {
            console.error("Failed to update brand:", error);
            toast.error("Failed to save changes. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        syncFormFromUser(user);
        setIsEditing(false);
    };

    if (!isMounted) return null;

    const initials = (user?.full_name || "U")
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-12 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-6">
                {/* Page Header + Segmented Tab Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
                            <Settings2 className="w-7 h-7 text-primary" />
                            Settings
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage your workspace account, brand identity, and external API integrations.
                        </p>
                    </div>

                    <TabsList className="grid grid-cols-2 w-full sm:w-auto sm:min-w-[320px] h-10 p-1 bg-muted/70 border border-border rounded-xl">
                        <TabsTrigger
                            value="profile"
                            className="rounded-lg text-xs font-semibold gap-1.5 data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm"
                        >
                            <User className="w-3.5 h-3.5" />
                            Profile & Brand
                        </TabsTrigger>
                        <TabsTrigger
                            value="integrations"
                            disabled={user?.role !== "admin"}
                            className="rounded-lg text-xs font-semibold gap-1.5 data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm"
                        >
                            <KeyRound className="w-3.5 h-3.5" />
                            Integrations & Keys{user?.role !== "admin" ? " (Admin)" : ""}
                        </TabsTrigger>
                    </TabsList>
                </div>

                <AnimatePresence mode="wait">
                    <TabsContent key="profile" value="profile" className="outline-none space-y-6 mt-0">
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.18 }}
                            className="space-y-6"
                        >
                            {/* Personal Profile Card */}
                            <Card className="border-border shadow-sm rounded-2xl bg-card overflow-hidden">
                                <CardContent className="p-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                                        <div className="flex items-center gap-4">
                                            <div className="h-16 w-16 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold shadow-sm shrink-0">
                                                {initials}
                                            </div>
                                            <div className="space-y-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2 className="text-xl font-bold tracking-tight text-foreground truncate">
                                                        {user?.full_name || "Workspace User"}
                                                    </h2>
                                                    <Badge
                                                        variant="outline"
                                                        className="text-emerald-700 border-emerald-200 bg-emerald-50 text-xs font-medium gap-1"
                                                    >
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        Active
                                                    </Badge>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <Mail className="w-3.5 h-3.5 shrink-0" />
                                                    <span className="truncate">{user?.email || "No email provided"}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2.5 self-start sm:self-center">
                                            <Badge
                                                variant="outline"
                                                className="px-3 py-1.5 text-xs font-semibold text-primary border-primary/25 bg-primary/5 gap-1.5"
                                            >
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                {user?.role === "admin" ? "System Administrator" : "Campaign Manager"}
                                            </Badge>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Brand Profile Card */}
                            <Card className="border-border shadow-sm rounded-2xl bg-card overflow-hidden">
                                <CardHeader className="px-6 py-5 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 space-y-0">
                                    <div className="space-y-1">
                                        <CardTitle className="text-lg font-bold tracking-tight flex items-center gap-2">
                                            <Briefcase className="w-4 h-4 text-primary" />
                                            Brand Profile
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Used by CreatorPulse AI to score creator Brand-Fit and personalize outreach sequences.
                                        </CardDescription>
                                    </div>

                                    {user?.brand && (
                                        <div className="flex items-center gap-2 self-start sm:self-center">
                                            {isEditing ? (
                                                <>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleCancel}
                                                        disabled={isSaving}
                                                        className="h-9 text-xs"
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        onClick={handleSave}
                                                        disabled={isSaving}
                                                        className="h-9 text-xs gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
                                                    >
                                                        {isSaving ? (
                                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                        ) : null}
                                                        {isSaving ? "Saving..." : "Save Changes"}
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    {user.brand.website && (
                                                        <a
                                                            href={user.brand.website}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-9 text-xs gap-1.5"
                                                            >
                                                                <ExternalLink className="w-3.5 h-3.5" />
                                                                Visit Website
                                                            </Button>
                                                        </a>
                                                    )}
                                                    <Button
                                                        size="sm"
                                                        onClick={() => setIsEditing(true)}
                                                        className="h-9 text-xs gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                        Edit Profile
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </CardHeader>

                                <CardContent className="p-6 space-y-6">
                                    {user?.brand ? (
                                        <>
                                            {/* Structured 2x2 Key Attributes Grid */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                                {/* Company Name */}
                                                <div className="rounded-xl border border-border/70 bg-muted/25 p-4 space-y-1.5">
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                        <Briefcase className="w-3.5 h-3.5 text-primary" />
                                                        Company Name
                                                    </div>
                                                    {isEditing ? (
                                                        <Input
                                                            value={formData.name}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, name: e.target.value })
                                                            }
                                                            placeholder="e.g. Glow Botanics"
                                                            className="h-9 bg-background text-sm"
                                                        />
                                                    ) : (
                                                        <div className="font-semibold text-sm text-foreground truncate">
                                                            {user.brand.name || "—"}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Website */}
                                                <div className="rounded-xl border border-border/70 bg-muted/25 p-4 space-y-1.5">
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                        <LinkIcon className="w-3.5 h-3.5 text-primary" />
                                                        Website
                                                    </div>
                                                    {isEditing ? (
                                                        <Input
                                                            value={formData.website}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, website: e.target.value })
                                                            }
                                                            placeholder="https://..."
                                                            className="h-9 bg-background text-sm"
                                                        />
                                                    ) : user.brand.website ? (
                                                        <a
                                                            href={user.brand.website}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="block font-semibold text-sm text-primary hover:underline truncate"
                                                        >
                                                            {user.brand.website.replace(/^https?:\/\//, "")}
                                                        </a>
                                                    ) : (
                                                        <div className="font-semibold text-sm text-muted-foreground">—</div>
                                                    )}
                                                </div>

                                                {/* Industry */}
                                                <div className="rounded-xl border border-border/70 bg-muted/25 p-4 space-y-1.5">
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                        <Globe className="w-3.5 h-3.5 text-primary" />
                                                        Industry
                                                    </div>
                                                    {isEditing ? (
                                                        <Input
                                                            value={formData.industry}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, industry: e.target.value })
                                                            }
                                                            placeholder="e.g. Clean Skincare"
                                                            className="h-9 bg-background text-sm"
                                                        />
                                                    ) : (
                                                        <div className="font-semibold text-sm text-foreground truncate">
                                                            {user.brand.industry || "—"}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Budget & Tier */}
                                                <div className="rounded-xl border border-border/70 bg-muted/25 p-4 space-y-1.5">
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                        <Wallet className="w-3.5 h-3.5 text-primary" />
                                                        Budget & Tier
                                                    </div>
                                                    {isEditing ? (
                                                        <div className="grid grid-cols-2 gap-1.5">
                                                            <select
                                                                aria-label="Brand budget"
                                                                className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
                                                                value={formData.budget}
                                                                onChange={(e) =>
                                                                    setFormData({ ...formData, budget: e.target.value })
                                                                }
                                                            >
                                                                <option value="">Budget</option>
                                                                <option value="starter">$1k–$5k</option>
                                                                <option value="growth">$5k–$20k</option>
                                                                <option value="scale">$20k+</option>
                                                            </select>
                                                            <select
                                                                aria-label="Creator tier"
                                                                className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
                                                                value={formData.tier}
                                                                onChange={(e) =>
                                                                    setFormData({ ...formData, tier: e.target.value })
                                                                }
                                                            >
                                                                <option value="">Tier</option>
                                                                <option value="market">New Market</option>
                                                                <option value="micro">Micro</option>
                                                                <option value="macro">Macro</option>
                                                                <option value="mega">Mega</option>
                                                            </select>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="font-semibold text-sm text-foreground">
                                                                {BUDGET_LABELS[user.brand.budget] ||
                                                                    user.brand.budget ||
                                                                    "Not set"}
                                                            </span>
                                                            {user.brand.tier && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="text-[11px] font-medium capitalize"
                                                                >
                                                                    <Layers className="w-3 h-3 mr-1" />
                                                                    {TIER_LABELS[user.brand.tier] || user.brand.tier}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* About the Brand */}
                                            <div className="space-y-2">
                                                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                    About the Brand
                                                </div>
                                                {isEditing ? (
                                                    <Textarea
                                                        value={formData.summary}
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, summary: e.target.value })
                                                        }
                                                        className="min-h-[110px] resize-y bg-background text-sm"
                                                        placeholder="Describe your brand's mission, target audience, and value proposition..."
                                                    />
                                                ) : (
                                                    <div className="text-sm leading-relaxed text-foreground/90 bg-muted/25 p-4 rounded-xl border border-border/70">
                                                        {user.brand.summary || "No brand description added yet."}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Products & Services */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                                                <div className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-2.5">
                                                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                        <Package className="w-3.5 h-3.5 text-primary" />
                                                        Key Products
                                                    </div>
                                                    {isEditing ? (
                                                        <Input
                                                            value={formData.products}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, products: e.target.value })
                                                            }
                                                            placeholder="e.g. Barrier Serum, SPF 50 Gel (comma separated)"
                                                            className="bg-background text-sm"
                                                        />
                                                    ) : (
                                                        <div className="flex flex-wrap gap-2">
                                                            {user.brand.products && user.brand.products.length > 0 ? (
                                                                user.brand.products.map((p: string, i: number) => (
                                                                    <Badge
                                                                        key={i}
                                                                        variant="outline"
                                                                        className="px-2.5 py-1 bg-card text-xs font-medium"
                                                                    >
                                                                        {p}
                                                                    </Badge>
                                                                ))
                                                            ) : (
                                                                <span className="text-xs text-muted-foreground italic">
                                                                    None listed yet
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-2.5">
                                                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                                                        Key Services
                                                    </div>
                                                    {isEditing ? (
                                                        <Input
                                                            value={formData.services}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, services: e.target.value })
                                                            }
                                                            placeholder="e.g. Creator Seeding, Affiliate Program"
                                                            className="bg-background text-sm"
                                                        />
                                                    ) : (
                                                        <div className="flex flex-wrap gap-2">
                                                            {user.brand.services && user.brand.services.length > 0 ? (
                                                                user.brand.services.map((s: string, i: number) => (
                                                                    <Badge
                                                                        key={i}
                                                                        variant="outline"
                                                                        className="px-2.5 py-1 bg-card text-xs font-medium"
                                                                    >
                                                                        {s}
                                                                    </Badge>
                                                                ))
                                                            ) : (
                                                                <span className="text-xs text-muted-foreground italic">
                                                                    None listed yet
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-12 text-center">
                                            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                                                <Target className="w-6 h-6" />
                                            </div>
                                            <h3 className="text-base font-semibold text-foreground">
                                                No Brand Profile Yet
                                            </h3>
                                            <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1 mb-5">
                                                Set up your brand identity so CreatorPulse AI can score creators and write tailored pitches.
                                            </p>
                                            <Button
                                                onClick={() => (window.location.href = "/onboarding")}
                                                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                                            >
                                                Start Onboarding
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                    </TabsContent>

                    <TabsContent key="integrations" value="integrations" className="outline-none mt-0">
                        {user?.role === "admin" ? (
                            <AdminIntegrationsPanel />
                        ) : (
                            <Card className="border-border shadow-sm rounded-2xl">
                                <CardContent className="py-12 text-center text-sm text-muted-foreground">
                                    System Administrator privileges are required to configure external API keys (FR-02).
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </AnimatePresence>
            </Tabs>
        </div>
    );
}
