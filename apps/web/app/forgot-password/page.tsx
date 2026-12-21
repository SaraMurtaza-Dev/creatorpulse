"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Loader2,
    ArrowRight,
    Lock,
    Mail
} from "lucide-react";
import { Logo } from "@/components/dashboard/logo";

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function onSubmit(event: React.FormEvent) {
        event.preventDefault();
        setIsLoading(true);
        // Simulate API call to send OTP
        setTimeout(() => {
            setIsLoading(false);
            // Redirect to verify page with reset mode
            router.push(`/verify?email=${encodeURIComponent(email)}&mode=reset`);
        }, 1500);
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
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center"
                    >
                        <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Lock className="w-8 h-8 text-primary" />
                        </div>

                        <h1 className="text-2xl font-bold mb-2">Forgot password?</h1>
                        <p className="text-muted-foreground text-sm mb-8">
                            Enter your email address and we'll send you a verification code to reset your password.
                        </p>

                        <form onSubmit={onSubmit} className="space-y-4 text-left">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email address</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="name@company.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="h-11 pl-10"
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <>
                                        Send Reset Code
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </>
                                )}
                            </Button>
                        </form>

                        <div className="mt-8">
                            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors inline-flex items-center">
                                <ArrowRight className="w-3 h-3 mr-2 rotate-180" />
                                Back to login
                            </Link>
                        </div>
                    </motion.div>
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
