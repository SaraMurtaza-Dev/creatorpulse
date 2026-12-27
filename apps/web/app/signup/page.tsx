"use client";

import Link from "next/link";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Check,
    Mail,
    Lock,
    Loader2,
    User,
    Building2,
    ArrowRight,
    Sparkles,
    Shield,
    Zap,
    Target,
    Users,
    Eye,
    EyeOff,
    CheckCircle2,
    Globe,
    Clock,
    TrendingUp,
    MessageSquare,
    Calendar,
    MousePointer2,
    Rocket,
} from "lucide-react";
import { Logo } from "@/components/dashboard/logo";
import { AuthShowcasePanel } from "@/components/auth/auth-showcase-panel";
import { register, login } from "@/lib/api";
import { toast } from "sonner";

const benefits = [
    {
        icon: Zap,
        title: "Auto-Negotiation",
        description: "AI handles rates & contracts for you",
        badge: "Revenue"
    },
    {
        icon: Target,
        title: "Hyper-Targeted",
        description: "98% match rate for brand fit",
        badge: "Quality"
    },
    {
        icon: MousePointer2,
        title: "Total Autonomy",
        description: "Onboards creators while you sleep",
        badge: "Ops"
    },
];

const features = [
    "Unlimited AI outreach",
    "Smart niche scoring",
    "Levanta integration",
    "24/7 Monitoring",
];

function SignupContent() {
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");

    const searchParams = useSearchParams();
    const plan = searchParams.get("plan") || "professional";
    const billing = searchParams.get("billing") || "monthly";

    const calculateStrength = (pass: string) => {
        let strength = 0;
        if (pass.length >= 8) strength++;
        if (/[A-Z]/.test(pass)) strength++;
        if (/[0-9]/.test(pass)) strength++;
        if (/[^A-Za-z0-9]/.test(pass)) strength++;
        return strength;
    };

    const strengthScore = calculateStrength(password);

    const getStrengthColor = (score: number) => {
        if (score === 0) return "bg-muted";
        if (score === 1) return "bg-red-500";
        if (score === 2) return "bg-orange-500";
        if (score === 3) return "bg-yellow-500";
        return "bg-green-500";
    };

    const router = useRouter();

    async function onSubmit(event: React.FormEvent) {
        event.preventDefault();
        setIsLoading(true);

        try {
            // 1. Register the user
            await register({
                email,
                password,
                full_name: fullName,
            });

            // 2. Redirect to checkout page
            const params = new URLSearchParams();
            params.set("name", fullName);
            params.set("email", email);
            params.set("plan", plan);
            params.set("billing", billing);
            router.push(`/checkout?${params.toString()}`);

        } catch (err) {
            console.error(err);
            const message = err instanceof Error ? err.message : "Failed to create account. Please try again.";
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    }


    return (
        <div className="h-screen w-full flex overflow-hidden">
            {/* Visual Side */}
            <AuthShowcasePanel variant="signup" />

            {/* Form Side */}
            <div className="w-full lg:flex-1 flex flex-col h-full bg-background relative z-10">
                {/* Logo */}
                <div className="p-6">
                    <Link href="/" className="inline-flex items-center gap-2.5 group">
                        <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10 shadow-lg shadow-primary/5 group-hover:scale-110 transition-transform p-1.5">
                            <Logo className="w-full h-full" />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-foreground">
                            CreatorPulse AI
                        </span>
                    </Link>
                </div>

                {/* Form Container */}
                <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
                    <div className="w-full max-w-[400px]">
                        {/* Header */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="mb-4"
                        >
                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground mb-2">
                                Create your account
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Start automating your influencer outreach in minutes
                            </p>
                        </motion.div>





                        {/* Form */}
                        <motion.form
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.3 }}
                            onSubmit={onSubmit}
                            className="space-y-4"
                        >
                            {/* Name Field */}
                            <div className="space-y-2">
                                <Label htmlFor="full-name" className="text-sm font-medium text-foreground">
                                    Full name
                                </Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="full-name"
                                        placeholder="John Doe"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="h-11 pl-10 bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        disabled={isLoading}
                                        required
                                    />
                                </div>
                            </div>


                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-medium text-foreground">
                                    Work email
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="john@company.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="h-11 pl-10 bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        disabled={isLoading}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-sm font-medium text-foreground">
                                    Password
                                </Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Min. 8 characters"
                                        className="h-11 pl-10 pr-10 bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        disabled={isLoading}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                                {/* Password Strength Indicator */}
                                <div className="flex gap-1 pt-1">
                                    {[1, 2, 3, 4].map((index) => (
                                        <div
                                            key={index}
                                            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${index <= strengthScore
                                                ? getStrengthColor(strengthScore)
                                                : "bg-muted"
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Terms Checkbox */}
                            <div className="flex items-start gap-3 py-2">
                                <Checkbox
                                    id="terms"
                                    checked={agreedToTerms}
                                    onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                                    className="mt-0.5 border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                />
                                <Label htmlFor="terms" className="text-xs text-muted-foreground leading-relaxed cursor-pointer">
                                    I agree to the{" "}
                                    <Link href="/terms" className="text-primary hover:text-primary/80 underline underline-offset-2">
                                        Terms of Service
                                    </Link>{" "}
                                    and{" "}
                                    <Link href="/privacy" className="text-primary hover:text-primary/80 underline underline-offset-2">
                                        Privacy Policy
                                    </Link>
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading || !agreedToTerms}
                                className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <>
                                        Create account
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </>
                                )}
                            </Button>
                        </motion.form>

                        {/* Sign in link */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4, delay: 0.4 }}
                            className="mt-6 text-center text-sm text-muted-foreground"
                        >
                            Already have an account?{" "}
                            <Link
                                href="/login"
                                className="font-medium text-primary hover:text-primary/80 transition-colors"
                            >
                                Sign in
                            </Link>
                        </motion.p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function SignupPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex flex-col items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-muted-foreground animate-pulse">Loading signup...</p>
                </div>
            </div>
        }>
            <SignupContent />
        </Suspense>
    );
}