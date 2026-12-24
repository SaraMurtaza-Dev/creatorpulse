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
            <div className="hidden lg:flex flex-1 relative bg-primary overflow-hidden items-center justify-center">
                {/* Background Pattern */}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(158.98deg, #1E37CC -33.92%, #0C132E 200.58%)' }}>
                    <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`, backgroundSize: '32px 32px' }} />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full" />
                </div>

                <div className="relative w-full max-w-xl px-12">
                    {/* Main Title - Scaled */}
                    <div className="text-center mb-16 relative z-20">
                        <motion.h2
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-xl xl:text-3xl font-bold text-white tracking-tight leading-[1.1]"
                        >
                            Welcome back to your <br />
                            <span className="text-[#93A8FF] italic">Intelligent Creator</span> <br />
                            Recruiting Agent.
                        </motion.h2>
                    </div>

                    <div className="relative">
                        {/* Floating Team Badge - Scaled */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{
                                opacity: 1,
                                x: 0,
                                y: [0, -8, 0]
                            }}
                            transition={{
                                delay: 0.3,
                                y: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                            }}
                            className="absolute -top-8 -left-8 z-20 bg-[#0C132E] border border-white/10 rounded-2xl p-3 flex items-center gap-3 shadow-2xl"
                        >
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-6 h-6 rounded-full border-2 border-[#0C132E] bg-accent/20" />
                                ))}
                                <div className="w-6 h-6 rounded-full border-2 border-[#0C132E] bg-accent flex items-center justify-center text-[10px] font-bold">+3</div>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-primary-foreground/40 uppercase tracking-tighter">Live Team</span>
                                <span className="text-xs font-bold text-primary-foreground leading-none">AI Recruiters</span>
                            </div>
                        </motion.div>

                        {/* Floating Status Pill - Scaled */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{
                                opacity: 1,
                                x: 0,
                                y: [0, 8, 0]
                            }}
                            transition={{
                                delay: 0.4,
                                y: { duration: 3.5, repeat: Infinity, ease: "easeInOut" }
                            }}
                            className="absolute -top-12 -right-8 z-20 bg-white border border-white/10 rounded-2xl p-3 flex items-center gap-3 shadow-2xl"
                        >
                            <div className="w-7 h-7 rounded-full bg-green-500/10 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Security</span>
                                <span className="text-xs font-bold text-slate-900 leading-none">SOC-2 Compliant</span>
                            </div>
                        </motion.div>

                        {/* Central Mockup Card - Scaled */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-[#0C132E]/75 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 xl:p-10 shadow-2xl relative overflow-hidden"
                            style={{ background: 'linear-gradient(158.98deg, rgba(30, 55, 204, 0.88) -33.92%, rgba(12, 19, 46, 0.94) 180%)' }}
                        >
                            <div className="absolute top-0 right-0 p-8 opacity-10">
                                <Rocket className="w-20 h-20 text-white" />
                            </div>

                            <div className="relative z-10">
                                <h3 className="text-2xl xl:text-3xl font-bold text-white mb-1.5">Live Recruiting Pulse</h3>
                                <p className="text-xs font-bold text-[#93A8FF] uppercase tracking-[2px] mb-8">CAMPAIGN: SUMMER-LAUNCH-26</p>

                                <div className="space-y-8">
                                    {/* Progress Row */}
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-end">
                                            <span className="text-xs font-bold text-primary-foreground/40 uppercase tracking-widest">Pipeline Health</span>
                                            <span className="text-sm font-bold text-primary-foreground">98.5%</span>
                                        </div>
                                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: '98%' }}
                                                transition={{ duration: 1, delay: 0.5 }}
                                                className="h-full bg-accent shadow-[0_0_20px_rgba(var(--accent),0.5)]"
                                            />
                                        </div>
                                    </div>

                                    {/* Signal Rows */}
                                    <div className="space-y-3">
                                        <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-between border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <TrendingUp className="w-4 h-4 text-accent" />
                                                <span className="text-xs font-bold text-primary-foreground/60 uppercase tracking-widest">Creator Sentiment</span>
                                            </div>
                                            <span className="text-xs font-black text-accent tracking-widest">HIGH INTEREST</span>
                                        </div>
                                        <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-between border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <Zap className="w-4 h-4 text-accent" />
                                                <span className="text-xs font-bold text-primary-foreground/60 uppercase tracking-widest">Avg. Response</span>
                                            </div>
                                            <span className="text-xs font-black text-accent tracking-widest">2.4 HOURS</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-10 pt-6 border-t border-white/5">
                                    <p className="text-[10px] font-bold text-primary-foreground/20 uppercase tracking-[3px]">Updated: Real-time Data Sync</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Floating ROI Card - Scaled */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{
                                opacity: 1,
                                y: [0, -12, 0]
                            }}
                            transition={{
                                delay: 0.6,
                                y: { duration: 5, repeat: Infinity, ease: "easeInOut" }
                            }}
                            className="absolute -bottom-12 -right-12 z-20 bg-accent/20 backdrop-blur-xl border border-white/20 rounded-[24px] p-5 shadow-2xl"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center">
                                    <TrendingUp className="w-6 h-6 text-accent" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-primary-foreground/40 uppercase tracking-widest">Proj. ROI</span>
                                    <span className="text-xl font-black text-accent">+204%</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Floating Velocity Badge - Scaled */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{
                                opacity: 1,
                                y: [0, 12, 0]
                            }}
                            transition={{
                                delay: 0.7,
                                y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
                            }}
                            className="absolute -bottom-16 -left-12 z-20 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[24px] p-5 shadow-2xl"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center">
                                    <Zap className="w-6 h-6 text-accent" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-primary-foreground/40 uppercase tracking-widest">Outreach</span>
                                    <span className="text-xl font-black text-primary-foreground">Automated</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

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