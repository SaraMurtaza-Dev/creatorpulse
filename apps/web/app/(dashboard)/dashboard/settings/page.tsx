"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Settings2,
    User,
    Target,
    Building2,
    MapPin,
    Wallet,
    Layers,
    Globe,
    Mail,
    Link as LinkIcon,
    FileText,
    LayoutGrid,
    Tag,
    Briefcase,
    Save,
    X,
    Pencil
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { fetchUser, createBrand } from "@/lib/api";
import { AdminIntegrationsPanel } from "@/components/dashboard/admin-integrations-panel";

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
        services: ""
    });

    useEffect(() => {
        setIsMounted(true);
        fetchUser().then((userData) => {
            setUser(userData);
            if (userData?.brand) {
                setFormData({
                    name: userData.brand.name || "",
                    website: userData.brand.website || "",
                    industry: userData.brand.industry || "",
                    budget: userData.brand.budget || "",
                    tier: userData.brand.tier || "",
                    summary: userData.brand.summary || "",
                    products: Array.isArray(userData.brand.products) ? userData.brand.products.join(", ") : "",
                    services: Array.isArray(userData.brand.services) ? userData.brand.services.join(", ") : ""
                });
            }
        }).catch(console.error);
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Prepare payload
            const payload = {
                ...formData,
                products: formData.products.split(",").map(s => s.trim()).filter(Boolean),
                services: formData.services.split(",").map(s => s.trim()).filter(Boolean)
            };

            await createBrand(payload);

            // Refresh user data
            const updatedUser = await fetchUser();
            setUser(updatedUser);
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to update brand:", error);
            alert("Failed to save changes. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        // Reset form data to current user state
        if (user?.brand) {
            setFormData({
                name: user.brand.name || "",
                website: user.brand.website || "",
                industry: user.brand.industry || "",
                budget: user.brand.budget || "",
                tier: user.brand.tier || "",
                summary: user.brand.summary || "",
                products: Array.isArray(user.brand.products) ? user.brand.products.join(", ") : "",
                services: Array.isArray(user.brand.services) ? user.brand.services.join(", ") : ""
            });
        }
        setIsEditing(false);
    };

    if (!isMounted) return null;

    return (
        <div className="space-y-8 pb-10 max-w-5xl mx-auto px-4 sm:px-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pt-6">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
                <p className="text-base text-muted-foreground">Manage your account settings and brand profile.</p>
            </div>

            {/* Main Content */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="profile">Profile & Brand</TabsTrigger>
                    <TabsTrigger value="integrations" disabled={user?.role !== "admin"}>
                        Integrations & Keys {user?.role !== "admin" ? "(Admin)" : ""}
                    </TabsTrigger>
                </TabsList>


                <AnimatePresence mode="wait">
                    <TabsContent key="profile" value="profile" className="outline-none space-y-8">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-8"
                        >
                            {/* User Profile Section */}
                            <section className="grid gap-6 md:grid-cols-[240px_1fr]">
                                <div className="space-y-1">
                                    <h3 className="text-lg font-semibold">Personal Profile</h3>
                                    <p className="text-sm text-muted-foreground">Manage your personal details.</p>
                                </div>
                                <Card className="border-border shadow-sm">
                                    <CardContent className="p-6">
                                        <div className="flex items-center gap-6">
                                            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
                                                {user?.full_name?.charAt(0) || "U"}
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-lg font-semibold">{user?.full_name || "Guest User"}</h4>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <Mail className="w-4 h-4" />
                                                    {user?.email || "No email provided"}
                                                </div>
                                                <div className="pt-2 flex items-center gap-2">
                                                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                                                        Active Account
                                                    </Badge>
                                                    <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5">
                                                        {user?.role === "admin" ? "System Administrator" : "Campaign Manager"}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </section>

                            <div className="border-t border-border" />

                            {/* Brand Info Section */}
                            <section className="grid gap-6 md:grid-cols-[240px_1fr]">
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <h3 className="text-lg font-semibold">Brand Profile</h3>
                                        <p className="text-sm text-muted-foreground">
                                            Your brand's identity and campaign preferences.
                                        </p>
                                    </div>
                                    {!isEditing && user?.brand?.website && (
                                        <a href={user.brand.website} target="_blank" rel="noopener noreferrer">
                                            <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                                                <LinkIcon className="w-4 h-4" />
                                                Visit Website
                                            </Button>
                                        </a>
                                    )}
                                </div>

                                <Card className="border-border shadow-sm relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 to-purple-500/50" />

                                    <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-6">
                                        <div className="space-y-1">
                                            <CardTitle className="text-xl">Brand Details</CardTitle>
                                            <p className="text-sm text-muted-foreground">
                                                This information helps AI generate personalized outreach.
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {isEditing ? (
                                                <>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={handleCancel}
                                                        disabled={isSaving}
                                                        className="text-muted-foreground hover:text-foreground"
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        onClick={handleSave}
                                                        disabled={isSaving}
                                                        className="gap-2"
                                                    >
                                                        {isSaving ? "Saving..." : "Save Changes"}
                                                    </Button>
                                                </>
                                            ) : (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setIsEditing(true)}
                                                    className="gap-2"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                    Edit Profile
                                                </Button>
                                            )}
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-8">
                                        {user?.brand ? (
                                            <>
                                                <div className="grid md:grid-cols-2 gap-8">
                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                                                <Briefcase className="w-4 h-4" />
                                                                Company Name
                                                            </div>
                                                            {isEditing ? (
                                                                <Input
                                                                    value={formData.name}
                                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                                    placeholder="e.g. Acme Inc."
                                                                />
                                                            ) : (
                                                                <div className="font-medium text-lg">{user.brand.name}</div>
                                                            )}
                                                        </div>

                                                        <div className="space-y-2">
                                                            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                                                <Globe className="w-4 h-4" />
                                                                Industry
                                                            </div>
                                                            {isEditing ? (
                                                                <Input
                                                                    value={formData.industry}
                                                                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                                                                    placeholder="e.g. SaaS"
                                                                />
                                                            ) : (
                                                                <div className="font-medium">{user.brand.industry || "—"}</div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                                                <LinkIcon className="w-4 h-4" />
                                                                Website
                                                            </div>
                                                            {isEditing ? (
                                                                <Input
                                                                    value={formData.website}
                                                                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                                                    placeholder="https://..."
                                                                />
                                                            ) : (
                                                                <div className="font-medium text-primary truncate">{user.brand.website}</div>
                                                            )}
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                                                    <Wallet className="w-4 h-4" />
                                                                    Budget
                                                                </div>
                                                                {isEditing ? (
                                                                    <select
                                                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                                        value={formData.budget}
                                                                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                                                    >
                                                                        <option value="">Select...</option>
                                                                        <option value="starter">$1k - $5k</option>
                                                                        <option value="growth">$5k - $20k</option>
                                                                        <option value="scale">$20k+</option>
                                                                    </select>
                                                                ) : (
                                                                    <div className="font-medium capitalize">{user.brand.budget || "—"}</div>
                                                                )}
                                                            </div>
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                                                    <Layers className="w-4 h-4" />
                                                                    Tier
                                                                </div>
                                                                {isEditing ? (
                                                                    <select
                                                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                                        value={formData.tier}
                                                                        onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                                                                    >
                                                                        <option value="">Select...</option>
                                                                        <option value="market">New Market</option>
                                                                        <option value="micro">Micro</option>
                                                                        <option value="macro">Macro</option>
                                                                        <option value="mega">Mega</option>
                                                                    </select>
                                                                ) : (
                                                                    <Badge variant="secondary" className="capitalize font-medium">
                                                                        {user.brand.tier || "—"}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-3">
                                                    <div className="text-sm font-medium text-muted-foreground">About the Brand</div>
                                                    {isEditing ? (
                                                        <Textarea
                                                            value={formData.summary}
                                                            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                                                            className="min-h-[120px] resize-y"
                                                            placeholder="Describe your brand's mission and value proposition..."
                                                        />
                                                    ) : (
                                                        <div className="text-sm leading-relaxed text-foreground/90 bg-muted/30 p-4 rounded-lg border border-border/50">
                                                            {user.brand.summary || "No description available."}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-8">
                                                    <div className="space-y-3">
                                                        <div className="text-sm font-medium text-muted-foreground">Key Products</div>
                                                        {isEditing ? (
                                                            <Input
                                                                value={formData.products}
                                                                onChange={(e) => setFormData({ ...formData, products: e.target.value })}
                                                                placeholder="e.g. Shoes, T-Shirts (comma separated)"
                                                            />
                                                        ) : (
                                                            <div className="flex flex-wrap gap-2">
                                                                {user.brand.products && user.brand.products.length > 0 ? (
                                                                    user.brand.products.map((p: string, i: number) => (
                                                                        <Badge key={i} variant="outline" className="px-3 py-1 bg-background">
                                                                            {p}
                                                                        </Badge>
                                                                    ))
                                                                ) : (
                                                                    <div className="text-sm text-muted-foreground italic">None listed</div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="space-y-3">
                                                        <div className="text-sm font-medium text-muted-foreground">Key Services</div>
                                                        {isEditing ? (
                                                            <Input
                                                                value={formData.services}
                                                                onChange={(e) => setFormData({ ...formData, services: e.target.value })}
                                                                placeholder="e.g. Marketing, Consulting (comma separated)"
                                                            />
                                                        ) : (
                                                            <div className="flex flex-wrap gap-2">
                                                                {user.brand.services && user.brand.services.length > 0 ? (
                                                                    user.brand.services.map((s: string, i: number) => (
                                                                        <Badge key={i} variant="outline" className="px-3 py-1 bg-background">
                                                                            {s}
                                                                        </Badge>
                                                                    ))
                                                                ) : (
                                                                    <div className="text-sm text-muted-foreground italic">None listed</div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                                                <Target className="w-12 h-12 mb-4 opacity-20" />
                                                <h3 className="text-lg font-medium text-foreground">No Brand Profile</h3>
                                                <p className="max-w-sm mx-auto mb-6">
                                                    Create your brand profile to unlock AI-powered features.
                                                </p>
                                                <Button onClick={() => window.location.href = '/onboarding'}>
                                                    Start Onboarding
                                                </Button>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </section>
                        </motion.div>
                    </TabsContent>

                    <TabsContent key="integrations" value="integrations" className="outline-none">
                        {user?.role === "admin" ? (
                            <AdminIntegrationsPanel />
                        ) : (
                            <Card className="border-border shadow-sm">
                                <CardContent className="py-12 text-center text-muted-foreground">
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