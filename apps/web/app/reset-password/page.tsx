"use client";

import Link from "next/link";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Loader2,
    ArrowRight,
    Lock,
    Eye,
    EyeOff,
    CheckCircle2,
    KeyRound
} from "lucide-react";
import { Logo } from "@/components/dashboard/logo";

function ResetPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    // In a real app, you'd use these to verify the session/token
    const email = searchParams.get("email");
    const code = searchParams.get("code");

    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // Calculate password strength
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

    async function onSubmit(event: React.FormEvent) {
        event.preventDefault();

        if (password !== confirmPassword) {
            return;
        }

        setIsLoading(true);
        // Simulate API call to reset password
        setTimeout(() => {
            setIsLoading(false);
            setIsSubmitted(true);
            // Redirect to dashboard as requested
            setTimeout(() => {
                router.push("/dashboard");
            }, 2000);
        }, 2000);
    }

    return (
        <div className="min-h-screen bg-background py-16 md:py-24 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="max-w-[440px] w-full mx-auto relative z-10 flex flex-col items-center">
                {/* Logo */}
                <div className="flex justify-center mb-10">
                    <Link href="/" className="inline-flex items-center gap-2.5 group">
                        <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10 shadow-lg shadow-primary/5 group-hover:scale-110 transition-transform p-1.5">
                            <Logo className="w-full h-full" />
                        </div>
                        <span className="font-bold text-2xl tracking-tight text-foreground">
                            AI SDR
                        </span>
                    </Link>
                </div>

                <div className="bg-card w-full border border-border rounded-3xl p-8 shadow-2xl shadow-primary/5">
                    {!isSubmitted ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center"
                        >
                            <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <KeyRound className="w-8 h-8 text-primary" />
                            </div>

                            <h1 className="text-2xl font-bold mb-2">Set new password</h1>
                            <p className="text-muted-foreground text-sm mb-8">
                                Create a strong password to secure your account.
                            </p>

                            <form onSubmit={onSubmit} className="space-y-4 text-left">
                                {/* New Password */}
                                <div className="space-y-2">
                                    <Label htmlFor="password">New Password</Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            className="h-11 pl-10 pr-10"
                                            disabled={isLoading}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    {/* Password Strength Indicator */}
                                    <div className="flex gap-1 pt-1 h-1">
                                        {[1, 2, 3, 4].map((index) => (
                                            <div
                                                key={index}
                                                className={`h-full flex-1 rounded-full transition-colors duration-300 ${index <= strengthScore
                                                    ? getStrengthColor(strengthScore)
                                                    : "bg-muted"
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Confirm Password */}
                                <div className="space-y-2">
                                    <Label htmlFor="confirm-password">Confirm Password</Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            id="confirm-password"
                                            type={showConfirmPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            className="h-11 pl-10 pr-10"
                                            disabled={isLoading}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={isLoading || password !== confirmPassword || password.length < 8}
                                    className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg"
                                >
                                    {isLoading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            Reset Password
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </>
                                    )}
                                </Button>
                            </form>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-4"
                        >
                            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", stiffness: 200, damping: 10 }}
                                >
                                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                                </motion.div>
                            </div>
                            <h2 className="text-2xl font-bold mb-2">Password reset!</h2>
                            <p className="text-muted-foreground mb-6">
                                Your password has been successfully updated. Redirecting you to the dashboard...
                            </p>
                        </motion.div>
                    )}

                    {!isSubmitted && (
                        <div className="mt-8 text-center">
                            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors inline-flex items-center">
                                <ArrowRight className="w-3 h-3 mr-2 rotate-180" />
                                Back to login
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Background Aesthetics */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
                <div className="absolute bottom-[20%] right-[10%] w-[350px] h-[350px] bg-accent/5 rounded-full blur-[100px]" />
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}
