"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Globe,
    Building2,
    ArrowRight,
    Search,
    Sparkles,
    CheckCircle2,
    Cpu,
    Zap,
    Briefcase,
    Package,
    Layout,
    Layers,
    MapPin,
    X,
    ChevronDown,
    Plus,
    Linkedin,
    Twitter,
    Code,
    Edit3,
    Rocket,
    Shield,
    Loader2
} from "lucide-react";
import { Stepper } from "@/components/ui/stepper";
import { Logo } from "@/components/dashboard/logo";

import { analyzeBrand, createBrand } from "@/lib/api";

// ... existing imports

type OnboardingStep = "form" | "loading" | "result" | "completing";

function OnboardingContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // URL Params
    const urlName = searchParams.get("name") || "";
    const urlEmail = searchParams.get("email") || "";
    const urlCompany = searchParams.get("company") || "";
    const urlWebsite = searchParams.get("website") || "";

    const [step, setStep] = useState<OnboardingStep>(urlCompany ? "result" : "form");
    const [companyName, setCompanyName] = useState(urlCompany);
    const [websiteUrl, setWebsiteUrl] = useState(urlWebsite);
    const [traces, setTraces] = useState<string[]>([]);

    // Result State (Editable)
    const [workspaceName, setWorkspaceName] = useState(urlCompany || "Your Company");
    const [industry, setIndustry] = useState("DTC & E-commerce");
    const [location, setLocation] = useState("San Francisco, CA");
    const [summary, setSummary] = useState(`A premium lifestyle brand seeking authentic partnerships with creators to drive engagement and sales for ${urlCompany || 'our products'}.`);
    const [budget, setBudget] = useState("");
    const [tier, setTier] = useState("");

    // Influencer Specific Content
    const [products, setProducts] = useState(["Fashion & Apparel", "Beauty & Cosmetics", "Tech & Gadgets"]);
    const [services, setServices] = useState(["Brand Awareness", "Drive Conversions", "UGC Content Creation", "Long-term Partnerships"]);

    const [newProduct, setNewProduct] = useState("");
    const [newService, setNewService] = useState("");

    const simulationSteps = [
        "Initializing brand crawler...",
        "Analyzing social presence...",
        "Identifying niche hashtags...",
        "Extracting audience demographics...",
        "Scanning competitor influencers...",
        "Evaluating brand aesthetic...",
        "Cataloging campaign assets...",
        "Calibrating creator quality filters...",
        "Constructing recruiting persona...",
        "Finalizing profile data..."
    ];

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!companyName || !websiteUrl) return;

        // Sync the company name to workspace name for the results page
        setWorkspaceName(companyName);
        setStep("loading");

        // 1. Start Simulation Animation
        const simulationPromise = new Promise<void>((resolve) => {
            let currentStep = 0;
            // Use a slightly faster interval to make the wait feel responsive but substantial
            const interval = setInterval(() => {
                if (currentStep < simulationSteps.length) {
                    setTraces(prev => [...prev, simulationSteps[currentStep]]);
                    currentStep++;
                } else {
                    clearInterval(interval);
                    resolve();
                }
            }, 800);
        });

        // 2. Start API Analysis
        const apiPromise = analyzeBrand([websiteUrl])
            .then(response => {
                if (response.data) {
                    const data = response.data;
                    console.log("Analysis Data:", data);

                    if (data.business_name) setWorkspaceName(data.business_name);
                    if (data.business_description) setSummary(data.business_description);

                    // Map categories to Products/Niches
                    if (data.business_categories) {
                        const cats = data.business_categories.split(',').map((s: string) => s.trim()).filter(Boolean);
                        if (cats.length > 0) {
                            setProducts(cats);
                            setIndustry(cats[0]);
                        }
                    }

                    // Map USPs to Services/Goals
                    if (data.unique_selling_points) {
                        const usps = data.unique_selling_points.split(',').map((s: string) => s.trim()).filter(Boolean);
                        // Take top 4 USPs as goals/services
                        if (usps.length > 0) setServices(usps.slice(0, 4));
                    }
                }
            })
            .catch(err => {
                console.error("Onboarding analysis failed, using defaults:", err);
                // Fallback is default state
            });

        // Wait for both to complete
        await Promise.all([simulationPromise, apiPromise]);

        setTimeout(() => setStep("result"), 800);
    };



    const handleComplete = async () => {
        setStep("completing");

        try {
            await createBrand({
                name: workspaceName,
                website: websiteUrl,
                industry: industry,
                location: location,
                summary: summary,
                products: products,
                services: services,
                budget: budget,
                tier: tier
            });
        } catch (error) {
            console.error("Failed to create brand:", error);
            // Continue anyway to dashboard
        }

        setTimeout(() => {
            router.push("/dashboard");
        }, 3500);
    };

    return (
        <div className="min-h-screen bg-background py-16 md:py-24 flex flex-col items-center">
            <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 relative z-10">
                <Stepper currentStep={3} />

                <div className="mt-12">
                    <AnimatePresence mode="wait">
                        {step === "form" && (
                            <motion.div
                                key="form"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="w-full max-w-[500px] mx-auto relative z-10"
                            >
                                <div className="text-center mb-10">
                                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/5 mb-6 border border-primary/10">
                                        <Building2 className="w-8 h-8 text-primary" />
                                    </div>
                                    <h1 className="text-3xl font-bold mb-3 tracking-tight">Create your profile</h1>
                                    <p className="text-muted-foreground">Tell us about your business to personalize your AI.</p>
                                </div>

                                <form onSubmit={handleFormSubmit} className="space-y-6 bg-card border border-border p-8 rounded-[32px] shadow-sm">
                                    <div className="space-y-2">
                                        <Label htmlFor="companyName" className="text-sm font-semibold text-foreground/80">Company Name</Label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                                            <Input
                                                id="companyName"
                                                placeholder="e.g. Acme Brand"
                                                value={companyName}
                                                onChange={e => setCompanyName(e.target.value)}
                                                className="h-14 pl-12 bg-background border-border rounded-2xl focus:ring-2 focus:ring-primary/10"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="websiteUrl" className="text-sm font-semibold text-foreground/80">Company Website</Label>
                                        <div className="relative">
                                            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                                            <Input
                                                id="websiteUrl"
                                                type="url"
                                                placeholder="https://acme.com"
                                                value={websiteUrl}
                                                onChange={e => setWebsiteUrl(e.target.value)}
                                                className="h-14 pl-12 bg-background border-border rounded-2xl focus:ring-2 focus:ring-primary/10"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <Button type="submit" className="w-full h-14 bg-primary hover:bg-primary/95 text-white font-bold rounded-2xl shadow-lg shadow-primary/10">
                                        Analyze Brand
                                        <ArrowRight className="w-5 h-5 ml-2" />
                                    </Button>
                                </form>
                            </motion.div >
                        )}

                        {step === "loading" && (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="w-full max-w-[600px] mx-auto mt-20 relative z-10 text-center flex flex-col items-center"
                            >
                                <div className="mb-12 relative inline-block">
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                                        className="w-32 h-32 rounded-full border-2 border-dashed border-primary/20 flex items-center justify-center"
                                    >
                                        <Search className="w-10 h-10 text-primary" />
                                    </motion.div>
                                    <div className="absolute -top-1 -right-1 w-10 h-10 bg-accent rounded-full flex items-center justify-center shadow-lg border-4 border-white">
                                        <Cpu className="w-4 h-4 text-accent-foreground" />
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold mb-6">Analyzing brand footprint...</h2>
                                <div className="bg-card border border-border rounded-3xl p-6 text-left w-full h-[270px] overflow-hidden font-mono text-[10px] space-y-2 shadow-sm relative">
                                    <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-card to-transparent pointer-events-none z-10" />
                                    <div className="space-y-2">
                                        {traces.map((trace, i) => (
                                            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 text-muted-foreground/80">
                                                <span className="text-primary/30 font-bold w-6 shrink-0">{i + 1}</span>
                                                <span className="truncate">{trace}</span>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {step === "result" && (
                            <motion.div
                                key="result"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="w-full max-w-[1000px] mx-auto relative z-10"
                            >
                                {/* Header */}
                                <div className="bg-card rounded-t-[32px] border-x border-t border-border p-8 flex justify-between items-start">
                                    <div>
                                        <h1 className="text-2xl font-bold text-foreground mb-1">Brand Intelligence</h1>
                                        <p className="text-muted-foreground text-sm">We've identified your key campaign needs. Refine them below.</p>
                                    </div>
                                    <div className="w-12 h-12 bg-card border border-border rounded-2xl flex items-center justify-center shadow-sm">
                                        <Layout className="w-6 h-6 text-muted-foreground/40" />
                                    </div>
                                </div>

                                {/* Analysis Grid */}
                                <div className="bg-card border border-border p-8 space-y-10">
                                    <section>
                                        <div className="flex items-center gap-2 mb-6">
                                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                                                <Sparkles className="w-3 h-3 text-primary" />
                                            </div>
                                            <h2 className="text-[10px] font-bold text-primary uppercase tracking-widest">Detected Profile</h2>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-6">
                                            {/* Profile Card */}
                                            <div className="bg-muted/30 border border-border/50 rounded-3xl p-6 relative group hover:border-border transition-all">
                                                <div className="flex items-center justify-between mb-6">
                                                    <div className="flex items-center gap-3">
                                                        <Building2 className="w-4 h-4 text-muted-foreground/40" />
                                                        <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">Core Information</span>
                                                    </div>
                                                    <Edit3 className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors" />
                                                </div>
                                                <div className="space-y-6">
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <Label className="text-[10px] font-bold text-muted-foreground/40 uppercase mb-1 block tracking-wider">Brand Name</Label>
                                                            <input
                                                                className="w-full bg-transparent font-bold text-foreground border-none p-0 focus:ring-0 outline-none"
                                                                value={workspaceName}
                                                                onChange={e => setWorkspaceName(e.target.value)}
                                                            />
                                                        </div>
                                                        <div>
                                                            <Label className="text-[10px] font-bold text-muted-foreground/40 uppercase mb-1 block tracking-wider">Category</Label>
                                                            <input
                                                                className="w-full bg-transparent font-bold text-foreground border-none p-0 focus:ring-0 outline-none"
                                                                value={industry}
                                                                onChange={e => setIndustry(e.target.value)}
                                                            />
                                                        </div>
                                                    </div>

                                                </div>
                                            </div>

                                            {/* Summary Card */}
                                            <div className="bg-muted/30 border border-border/50 rounded-3xl p-6 group hover:border-border transition-all">
                                                <div className="flex items-center gap-3 mb-6">
                                                    <Layers className="w-4 h-4 text-muted-foreground/40" />
                                                    <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">Brand Voice</span>
                                                </div>
                                                <textarea
                                                    className="w-full bg-transparent text-sm font-medium text-muted-foreground border-none p-0 focus:ring-0 outline-none resize-none h-[100px] leading-relaxed"
                                                    value={summary}
                                                    onChange={e => setSummary(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    <hr className="border-border/10" />

                                    {/* Services & Products Section */}
                                    <section>
                                        <div className="flex items-center gap-2 mb-8">
                                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                                                <Package className="w-3 h-3 text-primary" />
                                            </div>
                                            <h2 className="text[10px] font-bold text-primary uppercase tracking-widest">Recruiting Preferences</h2>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-8">
                                            {/* Products Card */}
                                            <div className="space-y-4">
                                                <Label className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest ml-1">Target Niches</Label>
                                                <div className="min-h-[140px] w-full bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-wrap gap-2 items-start content-start">
                                                    {products.map(product => (
                                                        <Badge key={product} variant="secondary" className="bg-primary/5 text-primary hover:bg-primary/10 border-none px-3 py-1.5 font-bold rounded-lg text-[11px] flex items-center gap-2 group">
                                                            {product}
                                                            <button onClick={() => setProducts(products.filter(p => p !== product))} className="hover:text-primary/80">
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        </Badge>
                                                    ))}
                                                    <div className="relative flex-1 min-w-[120px]">
                                                        <input
                                                            className="w-full text-xs font-bold text-muted-foreground/40 outline-none p-1.5 bg-transparent"
                                                            placeholder="+ Add Niche"
                                                            value={newProduct}
                                                            onChange={e => setNewProduct(e.target.value)}
                                                            onKeyDown={e => {
                                                                if (e.key === "Enter" && newProduct.trim()) {
                                                                    if (!products.includes(newProduct.trim())) setProducts([...products, newProduct.trim()]);
                                                                    setNewProduct("");
                                                                }
                                                            }}
                                                        />
                                                        <AnimatePresence>
                                                            {newProduct.trim() && (
                                                                <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-0 right-0 top-full mt-2 bg-card border border-border rounded-xl shadow-xl z-20">
                                                                    <button onClick={() => { setProducts([...products, newProduct.trim()]); setNewProduct(""); }} className="w-full p-3 text-left text-xs font-bold hover:bg-muted/50 flex items-center gap-2">
                                                                        <Plus className="w-3 h-3" /> Add "{newProduct}"
                                                                    </button>
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Services Card */}
                                            <div className="space-y-4">
                                                <Label className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest ml-1">Campaign Goals</Label>
                                                <div className="min-h-[140px] w-full bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-wrap gap-2 items-start content-start">
                                                    {services.map(service => (
                                                        <Badge key={service} variant="secondary" className="bg-accent/5 text-accent hover:bg-accent/10 border-none px-3 py-1.5 font-bold rounded-lg text-[11px] flex items-center gap-2 group">
                                                            {service}
                                                            <button onClick={() => setServices(services.filter(s => s !== service))} className="hover:text-accent/80">
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        </Badge>
                                                    ))}
                                                    <div className="relative flex-1 min-w-[120px]">
                                                        <input
                                                            className="w-full text-xs font-bold text-muted-foreground/40 outline-none p-1.5 bg-transparent"
                                                            placeholder="+ Add Goal"
                                                            value={newService}
                                                            onChange={e => setNewService(e.target.value)}
                                                            onKeyDown={e => {
                                                                if (e.key === "Enter" && newService.trim()) {
                                                                    if (!services.includes(newService.trim())) setServices([...services, newService.trim()]);
                                                                    setNewService("");
                                                                }
                                                            }}
                                                        />
                                                        <AnimatePresence>
                                                            {newService.trim() && (
                                                                <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-0 right-0 top-full mt-2 bg-card border border-border rounded-xl shadow-xl z-20">
                                                                    <button onClick={() => { setServices([...services, newService.trim()]); setNewService(""); }} className="w-full p-3 text-left text-xs font-bold hover:bg-muted/50 flex items-center gap-2">
                                                                        <Plus className="w-3 h-3" /> Add "{newService}"
                                                                    </button>
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    <hr className="border-border/10" />

                                    {/* Final Details */}
                                    <section>
                                        <div className="flex items-center gap-2 mb-8">
                                            <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center">
                                                <Zap className="w-3 h-3 text-muted-foreground" />
                                            </div>
                                            <h2 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Final Preferences</h2>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-8">
                                            <div className="space-y-3">
                                                <Label className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest ml-1">Budget Range</Label>
                                                <div className="relative">
                                                    <select
                                                        className="h-14 w-full bg-card border border-border rounded-2xl shadow-sm px-4 text-sm font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-primary/5 transition-all text-muted-foreground/60 focus:text-foreground"
                                                        value={budget}
                                                        onChange={(e) => setBudget(e.target.value)}
                                                    >
                                                        <option value="" disabled>Select budget...</option>
                                                        <option value="starter">$1k - $5k / mo</option>
                                                        <option value="growth">$5k - $20k / mo</option>
                                                        <option value="scale">$20k+ / mo</option>
                                                    </select>
                                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60 pointer-events-none" />
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <Label className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest ml-1">Creator Tier</Label>
                                                <div className="relative">
                                                    <select
                                                        className="h-14 w-full bg-card border border-border rounded-2xl shadow-sm px-4 text-sm font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-primary/5 transition-all text-muted-foreground/60 focus:text-foreground"
                                                        value={tier}
                                                        onChange={(e) => setTier(e.target.value)}
                                                    >
                                                        <option value="" disabled>Select tier...</option>
                                                        <option value="market">New Market Entry</option>
                                                        <option value="micro">Micro (10k - 50k)</option>
                                                        <option value="macro">Macro (50k - 500k)</option>
                                                        <option value="mega">Mega (500k+)</option>
                                                    </select>
                                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60 pointer-events-none" />
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                </div>

                                {/* Footer */}
                                <div className="bg-card rounded-b-[32px] border-x border-b border-border p-8">
                                    <Button
                                        onClick={handleComplete}
                                        className="w-full h-16 bg-primary hover:bg-primary/95 text-white font-bold rounded-2xl shadow-xl flex items-center justify-center gap-2 group tracking-widest text-xs uppercase uppercase transition-all active:scale-[0.98]"
                                    >
                                        Setup Complete
                                        <Rocket className="w-4 h-4 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </div>
                            </motion.div>
                        )
                        }

                        {
                            step === "completing" && (
                                <motion.div
                                    key="completing"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center overflow-hidden"
                                >
                                    {/* High-end Background Animation */}
                                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                                        <motion.div
                                            animate={{
                                                scale: [1, 1.2, 1],
                                                rotate: [0, 90, 180, 270, 360],
                                                opacity: [0.1, 0.2, 0.1]
                                            }}
                                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                            className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/20 via-transparent to-transparent rounded-full blur-[120px]"
                                        />
                                        <motion.div
                                            animate={{
                                                scale: [1.2, 1, 1.2],
                                                rotate: [360, 270, 180, 90, 0],
                                                opacity: [0.1, 0.15, 0.1]
                                            }}
                                            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                            className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-accent/20 via-transparent to-transparent rounded-full blur-[120px]"
                                        />

                                        {/* Animated Particles/Nodes */}
                                        {[...Array(20)].map((_, i) => (
                                            <motion.div
                                                key={i}
                                                initial={{
                                                    x: Math.random() * 100 + "%",
                                                    y: Math.random() * 100 + "%",
                                                    opacity: 0
                                                }}
                                                animate={{
                                                    y: [null, "-20%"],
                                                    opacity: [0, 1, 0]
                                                }}
                                                transition={{
                                                    duration: 2 + Math.random() * 3,
                                                    repeat: Infinity,
                                                    delay: Math.random() * 2
                                                }}
                                                className="absolute w-1 h-1 bg-primary/40 rounded-full"
                                            />
                                        ))}
                                    </div>

                                    <div className="relative z-10 text-center">
                                        <motion.div
                                            initial={{ scale: 0.8, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
                                            className="mb-8 relative inline-block"
                                        >
                                            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-white border border-border shadow-2xl flex items-center justify-center relative overflow-hidden p-5">
                                                <Logo className="w-full h-full" />
                                            </div>
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                                className="absolute -inset-4 border-2 border-dashed border-accent/20 rounded-full"
                                            />
                                        </motion.div>

                                        <motion.h2
                                            initial={{ y: 20, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ delay: 0.4 }}
                                            className="text-2xl md:text-4xl font-black text-accent mb-4 tracking-tight px-4"
                                        >
                                            Welcome to CreatorPulse AI
                                        </motion.h2>

                                        <motion.p
                                            initial={{ y: 20, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ delay: 0.5 }}
                                            className="text-slate-400 text-base md:text-lg max-w-md mx-auto mb-12 font-medium px-6"
                                        >
                                            Your AI Recruiter is now initialized and ready to scale your influencer campaigns.
                                        </motion.p>

                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: "240px" }}
                                            transition={{ duration: 3, ease: "easeInOut" }}
                                            className="h-1 bg-accent/20 rounded-full mx-auto relative overflow-hidden"
                                        >
                                            <motion.div
                                                animate={{ x: ["-100%", "100%"] }}
                                                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                                                className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-accent to-transparent"
                                            />
                                        </motion.div>

                                        <motion.p
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 1 }}
                                            className="mt-4 text-[10px] font-bold text-accent uppercase tracking-[4px]"
                                        >
                                            Launching Workspace...
                                        </motion.p>
                                    </div>

                                    <div className="absolute bottom-8 md:bottom-12 left-0 right-0 flex flex-wrap justify-center gap-6 md:gap-12 opacity-40 px-4">
                                        <div className="flex items-center gap-2"><Cpu className="w-3.5 h-3.5 md:w-4 md:h-4 text-accent" /><span className="text-[8px] md:text-[10px] font-bold text-accent uppercase tracking-widest">Neural Engine</span></div>
                                        <div className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 md:w-4 md:h-4 text-accent" /><span className="text-[8px] md:text-[10px] font-bold text-accent uppercase tracking-widest">Real-time Creator Match</span></div>
                                        <div className="flex items-center gap-2 lg:flex"><Shield className="w-3.5 h-3.5 md:w-4 md:h-4 text-accent" /><span className="text-[8px] md:text-[10px] font-bold text-accent uppercase tracking-widest">Enterprise Grade</span></div>
                                    </div>
                                </motion.div>
                            )}
                    </AnimatePresence>
                </div >
            </div >

            {/* Background Decorations */}
            < div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10" >
                <div className="absolute top-[10%] left-[-5%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[10%] right-[-5%] w-[450px] h-[450px] bg-accent/5 rounded-full blur-[120px]" />
            </div >
        </div >
    );
}

export default function OnboardingPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex flex-col items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-muted-foreground animate-pulse">Initializing onboarding...</p>
                </div>
            </div>
        }>
            <OnboardingContent />
        </Suspense>
    );
}
