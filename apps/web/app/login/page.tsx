"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Check,
    Mail,
    Lock,
    Loader2,
    ArrowRight,
    Sparkles,
    Shield,
    Zap,
    TrendingUp,
    Users,
    Calendar,
    MessageSquare,
    Eye,
    EyeOff,
    ArrowUpRight,
    CheckCircle2,
    Globe,
    Clock,
    Target,
    Bell,
    Rocket
} from "lucide-react";
import { Logo } from "@/components/dashboard/logo";
import { AuthShowcasePanel } from "@/components/auth/auth-showcase-panel";
import { login } from "@/lib/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const floatingCards = [
    {
        icon: Calendar,
        title: "Contract Signed",
        subtitle: "Approved: @jennie_fitness",
        time: "1m ago",
        color: "accent",
        badge: "Onboarded"
    },
    {
        icon: MessageSquare,
        title: "Rate Card Received",
        subtitle: "$500/Story (Negotiated -20%)",
        time: "Just now",
        color: "primary-foreground",
        badge: "Under Budget"
    },
    {
        icon: Target,
        title: "High-Value Match",
        subtitle: "Engagement: 8.5% (Top 1%)",
        time: "5m ago",
        color: "accent",
        badge: "Verified"
    }
];

const metrics = [
    { label: "Active Convos", value: "1,240", change: "+12%" },
    { label: "Est. Reach", value: "4.5M", change: "+85%" },
    { label: "Creators", value: "850", change: "+18%" }
];

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();

    async function onSubmit(event: React.FormEvent) {
        event.preventDefault();
        setIsLoading(true);
        try {
            const data = await login({ email, password });
            if (data.access_token) {
                localStorage.setItem("token", data.access_token);
                // Set cookie for middleware (Session cookie)
                document.cookie = `token=${data.access_token}; path=/; SameSite=Lax`;
                // Role-specific dashboard redirect (UC-01)
                if (data.role === "admin") {
                    router.push("/dashboard/users");
                } else {
                    router.push("/dashboard/targeting");
                }
            } else {
                toast.error("Login failed. Please check your credentials.");
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Login failed");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="h-screen w-full flex overflow-hidden">
            {/* Visual Side */}
            <AuthShowcasePanel variant="login" />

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
                    <div className="w-full max-w-[360px]">
                        {/* Header */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="mb-6"
                        >
                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground mb-2">
                                Welcome back
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Sign in to access your AI recruiting dashboard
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
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-medium text-foreground">
                                    Email address
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="name@company.com"
                                        className="h-11 pl-10 bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        disabled={isLoading}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-sm font-medium text-foreground">
                                        Password
                                    </Label>
                                    <Link
                                        href="/forgot-password"
                                        className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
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
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg shadow-primary/20"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <>
                                        Sign in
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </>
                                )}
                            </Button>
                        </motion.form>

                        {/* Sign up link */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4, delay: 0.4 }}
                            className="mt-6 text-center text-sm text-muted-foreground"
                        >
                            Don't have an account?{" "}
                            <Link
                                href="/signup"
                                className="font-medium text-primary hover:text-primary/80 transition-colors"
                            >
                                Sign up free
                            </Link>
                        </motion.p>
                    </div>
                </div>

                {/* Footer Links */}
                <div className="p-4">
                    <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
                        <Link href="/privacy" className="hover:text-foreground transition-colors">
                            Privacy
                        </Link>
                        <Link href="/terms" className="hover:text-foreground transition-colors">
                            Terms
                        </Link>
                        <Link href="/help" className="hover:text-foreground transition-colors">
                            Help
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}