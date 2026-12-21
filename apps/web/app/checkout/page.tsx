"use client";

import { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    CreditCard,
    Lock,
    ShieldCheck,
    ArrowRight,
    Loader2,
    CheckCircle2,
    Calendar,
    Globe,
    Mail,
    Sparkles,
    Zap,
    Target,
    Crown,
    ArrowLeft,
    Check,
    Building2,
} from "lucide-react";
import Link from "next/link";
import { Stepper } from "@/components/ui/stepper";

const planIcons = {
    starter: Zap,
    professional: Target,
    enterprise: Crown,
};

const planColors = {
    starter: { bg: "bg-muted/30", text: "text-muted-foreground", border: "border-border/50" },
    professional: { bg: "bg-accent/10", text: "text-accent", border: "border-accent/20" },
    enterprise: { bg: "bg-primary/10", text: "text-primary", border: "border-primary/20" },
};

const planDetails = {
    starter: { name: "Starter", monthly: 49, yearly: 39 },
    professional: { name: "Professional", monthly: 199, yearly: 159 },
    enterprise: { name: "Enterprise", monthly: 499, yearly: 399 },
};

const includedFeatures = {
    starter: ["1,000 Outreach/month", "1 AI Recruiter", "Email support"],
    professional: ["12,000 Outreach/month", "5 AI Recruiters", "Priority support", "Instagram & TikTok Automation"],
    enterprise: ["Unlimited Outreach", "Unlimited Recruiters", "Dedicated manager", "Custom Strategy"],
};

function CheckoutContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const name = searchParams.get("name") || "";
    const email = searchParams.get("email") || "";
    const selectedPlanId = (searchParams.get("plan") || "professional") as keyof typeof planDetails;
    const billingCycle = searchParams.get("billing") || "yearly";

    const plan = planDetails[selectedPlanId] || planDetails.professional;
    const PlanIcon = planIcons[selectedPlanId] || Target;
    const planColor = planColors[selectedPlanId] || planColors.professional;
    const features = includedFeatures[selectedPlanId] || includedFeatures.professional;

    const pricePerMonth = billingCycle === "yearly" ? plan.yearly : plan.monthly;
    const totalMonthly = plan.monthly * (billingCycle === "yearly" ? 12 : 1);
    const totalYearly = plan.yearly * 12;
    const savings = billingCycle === "yearly" ? totalMonthly - totalYearly : 0;
    const total = billingCycle === "yearly" ? totalYearly : plan.monthly;

    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        cardName: name ? name.toUpperCase() : "",
        email: email || "",
        cardNumber: "",
        expiry: "",
        cvv: "",
        country: "United States",
    });

    // Removed useEffect for setting initial data as we do it in useState initialization

    const formatCardNumber = (value: string) => {
        const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
        const matches = v.match(/\d{4,16}/g);
        const match = (matches && matches[0]) || "";
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        return parts.length > 0 ? parts.join(" ") : v;
    };

    const formatExpiry = (value: string) => {
        return value
            .replace(/[^0-9]/g, "")
            .replace(/^([2-9])$/g, "0$1")
            .replace(/^(1[3-9])$/g, "01")
            .replace(/^0{1,}/g, "0")
            .replace(/^([0-1][0-2])([0-9]{2,2}).*/g, "$1/$2")
            .replace(/^(0[1-9]|1[0-2])([0-9]{1,2})$/g, "$1/$2")
            .substring(0, 5);
    };

    const formatCVV = (value: string) => {
        return value.replace(/[^0-9]/g, "").substring(0, 4);
    };

    const handleInputChange = (field: string, value: string) => {
        let formattedValue = value;
        if (field === "cardNumber") formattedValue = formatCardNumber(value);
        if (field === "expiry") formattedValue = formatExpiry(value);
        if (field === "cvv") formattedValue = formatCVV(value);
        if (field === "cardName") formattedValue = value.toUpperCase();
        if (field === "email") formattedValue = value.toLowerCase();
        setFormData((prev) => ({ ...prev, [field]: formattedValue }));
    };

    const handleCheckout = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            const params = new URLSearchParams();
            params.set("name", name);
            params.set("email", formData.email || email);
            params.set("plan", selectedPlanId);
            params.set("billing", billingCycle);
            router.push(`/verify?${params.toString()}`);
        }, 2000);
    };

    return (
        <div className="min-h-screen bg-background py-16 md:py-24 flex flex-col items-center">
            <div className="max-w-6xl w-full mx-auto px-4 sm:px-6">
                <Stepper currentStep={1} />

                <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start mt-12">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="lg:col-span-3 order-1 lg:order-2"
                    >
                        <div className="bg-card rounded-2xl border border-border p-6 md:p-8 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-foreground">
                                    Payment details
                                </h2>
                                <div className="flex items-center gap-2">
                                    <Lock className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">Secure checkout</span>
                                </div>
                            </div>

                            <form onSubmit={handleCheckout} className="space-y-5">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="email"
                                        className="text-sm font-medium text-foreground/80"
                                    >
                                        Email address
                                    </Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="you@company.com"
                                            value={formData.email}
                                            onChange={(e) => handleInputChange("email", e.target.value)}
                                            className="h-12 pl-10 bg-muted/30 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Card Section Header */}
                                <div className="pt-2">
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-sm font-medium text-foreground/80">
                                            Card information
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-8 h-5 rounded bg-blue-600 flex items-center justify-center">
                                                <span className="text-[8px] font-bold text-white">VISA</span>
                                            </div>
                                            <div className="w-8 h-5 rounded bg-red-500 flex items-center justify-center">
                                                <div className="flex">
                                                    <div className="w-2 h-2 rounded-full bg-red-600 opacity-80" />
                                                    <div className="w-2 h-2 rounded-full bg-yellow-500 -ml-1 opacity-80" />
                                                </div>
                                            </div>
                                            <div className="w-8 h-5 rounded bg-blue-800 flex items-center justify-center">
                                                <span className="text-[6px] font-bold text-white">AMEX</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="relative">
                                            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                id="card-number"
                                                placeholder="1234 5678 9012 3456"
                                                value={formData.cardNumber}
                                                onChange={(e) => handleInputChange("cardNumber", e.target.value)}
                                                className="h-12 pl-10 bg-muted/30 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="relative">
                                                <Input
                                                    id="expiry"
                                                    placeholder="MM / YY"
                                                    value={formData.expiry}
                                                    onChange={(e) => handleInputChange("expiry", e.target.value)}
                                                    className="h-12 bg-muted/30 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                                    required
                                                />
                                            </div>
                                            <div className="relative">
                                                <Input
                                                    id="cvv"
                                                    placeholder="CVV"
                                                    value={formData.cvv}
                                                    onChange={(e) => handleInputChange("cvv", e.target.value)}
                                                    className="h-12 bg-muted/30 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                                    required
                                                />
                                                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="card-name"
                                        className="text-sm font-medium text-foreground/80"
                                    >
                                        Name on card
                                    </Label>
                                    <Input
                                        id="card-name"
                                        placeholder="JOHN DOE"
                                        value={formData.cardName}
                                        onChange={(e) => handleInputChange("cardName", e.target.value)}
                                        className="h-12 bg-muted/30 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary uppercase"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="country"
                                        className="text-sm font-medium text-foreground/80"
                                    >
                                        Billing country
                                    </Label>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
                                        <select
                                            id="country"
                                            value={formData.country}
                                            onChange={(e) =>
                                                setFormData((prev) => ({ ...prev, country: e.target.value }))
                                            }
                                            className="w-full h-12 pl-10 pr-4 bg-muted/30 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none text-sm text-foreground"
                                        >
                                            <option>United States</option>
                                            <option>United Kingdom</option>
                                            <option>Canada</option>
                                            <option>Germany</option>
                                            <option>France</option>
                                            <option>Australia</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg shadow-primary/20 disabled:opacity-70"
                                    >
                                        {isLoading ? (
                                            <div className="flex items-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                <span>Processing payment...</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <span>Pay ${total.toLocaleString()}</span>
                                                <ArrowRight className="w-4 h-4" />
                                            </div>
                                        )}
                                    </Button>
                                </div>

                                <div className="flex items-center justify-center gap-4 pt-2">
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                        <span>256-bit SSL</span>
                                    </div>
                                    <div className="w-1 h-1 rounded-full bg-border" />
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Lock className="w-3.5 h-3.5" />
                                        <span>PCI Compliant</span>
                                    </div>
                                </div>
                            </form>
                        </div>

                        <div className="mt-6 flex items-center justify-center gap-6 text-xs text-muted-foreground">
                            <span>Powered by Stripe</span>
                            <span>SOC 2 Type II</span>
                            <span>GDPR Compliant</span>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="lg:col-span-2 order-2 lg:order-1"
                    >
                        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm sticky top-24">
                            {/* Plan Header */}
                            <div className={`p-6 ${planColor.bg} border-b ${planColor.border}`}>
                                <div className="flex items-center gap-3 mb-3">
                                    <div
                                        className={`w-10 h-10 rounded-xl ${planColor.bg} border ${planColor.border} flex items-center justify-center`}
                                    >
                                        <PlanIcon className={`w-5 h-5 ${planColor.text}`} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-foreground">
                                            {plan.name} Plan
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Billed {billingCycle === "yearly" ? "annually" : "monthly"}
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    href="/pricing"
                                    className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                                >
                                    Change plan
                                </Link>
                            </div>

                            <div className="p-6 border-b border-border/50">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                                    Includes
                                </p>
                                <ul className="space-y-2">
                                    {features.map((feature, i) => (
                                        <li key={i} className="flex items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                                            <span className="text-sm text-muted-foreground">
                                                {feature}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Pricing Breakdown */}
                            <div className="p-6">
                                <div className="space-y-3 mb-4">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            {plan.name} Plan × {billingCycle === "yearly" ? "12 months" : "1 month"}
                                        </span>
                                        <span className="text-foreground font-medium">
                                            ${billingCycle === "yearly" ? totalMonthly : plan.monthly}
                                        </span>
                                    </div>
                                    {billingCycle === "yearly" && savings > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-primary">Annual discount (20%)</span>
                                            <span className="text-primary font-medium">-${savings}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="h-px bg-border/50 mb-4" />

                                <div className="flex justify-between items-baseline mb-2">
                                    <span className="text-sm font-medium text-foreground">
                                        Total due today
                                    </span>
                                    <div className="text-right">
                                        <span className="text-2xl font-bold text-foreground">
                                            ${total.toLocaleString()}
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            /{billingCycle === "yearly" ? "year" : "month"}
                                        </span>
                                    </div>
                                </div>

                                {billingCycle === "yearly" && (
                                    <p className="text-xs text-muted-foreground text-right">
                                        ${pricePerMonth}/month billed annually
                                    </p>
                                )}
                            </div>

                            <div className="mx-6 mb-6 p-4 rounded-xl bg-primary/5 border border-primary/10">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <ShieldCheck className="w-4 h-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-foreground mb-0.5">
                                            14-day money-back guarantee
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Not satisfied? Get a full refund, no questions asked.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex flex-col items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-muted-foreground animate-pulse">Loading checkout...</p>
                </div>
            </div>
        }>
            <CheckoutContent />
        </Suspense>
    );
}