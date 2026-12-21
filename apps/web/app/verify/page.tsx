"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
    Loader2,
    ArrowRight,
    RefreshCcw,
    CheckCircle2,
    ShieldCheck
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Stepper } from "@/components/ui/stepper";
import { Logo } from "@/components/dashboard/logo";
import { sendOtp, verifyOtp } from "@/lib/api";
import { toast } from "sonner";

function VerifyContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const name = searchParams.get("name") || "";
    const email = searchParams.get("email") || "sarah@techcorp.com";
    const plan = searchParams.get("plan") || "professional";
    const billing = searchParams.get("billing") || "monthly";
    const mode = searchParams.get("mode") || "signup"; // 'signup' or 'reset'

    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const hasSentOtp = useRef(false);

    useEffect(() => {
        // Send OTP on mount
        if (email && !hasSentOtp.current) {
            hasSentOtp.current = true;
            sendOtp(email).catch(console.error);
        }
    }, [email]);

    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const data = e.clipboardData.getData("text").slice(0, 6);
        if (!/^\d+$/.test(data)) return;

        const newOtp = [...otp];
        data.split("").forEach((char, i) => {
            if (i < 6) newOtp[i] = char;
        });
        setOtp(newOtp);
        inputRefs.current[Math.min(data.length, 5)]?.focus();
    };

    const handleVerify = async () => {
        if (otp.some(digit => !digit)) return;

        setIsLoading(true);
        try {
            const result = await verifyOtp(email, otp.join(""));
            if (result.access_token) {
                localStorage.setItem("token", result.access_token);
                // Set cookie for middleware (Session cookie)
                document.cookie = `token=${result.access_token}; path=/; SameSite=Lax`;

                setIsVerified(true);

                // After showing success, redirect based on mode
                setTimeout(() => {
                    if (mode === "reset") {
                        router.push(`/reset-password?email=${encodeURIComponent(email)}&code=${otp.join("")}`);
                    } else {
                        const params = new URLSearchParams();
                        params.set("name", name);
                        params.set("email", email);
                        params.set("plan", plan);
                        params.set("billing", billing);
                        router.push(`/onboarding?${params.toString()}`);
                    }
                }, 1500);
            }
        } catch (error) {
            console.error(error);
            toast.error("Verification failed. Please check the code and try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        setIsResending(true);
        try {
            await sendOtp(email);
            setOtp(["", "", "", "", "", ""]);
            inputRefs.current[0]?.focus();
        } catch (err) {
            console.error(err);
        } finally {
            setIsResending(false);
        }
    };



    // Auto-verify when all digits are filled
    useEffect(() => {
        if (otp.every(digit => digit !== "") && !isVerified) {
            handleVerify();
        }
    }, [otp]);

    return (
        <div className="min-h-screen bg-background py-16 md:py-24 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="max-w-6xl w-full mx-auto relative z-10 flex flex-col items-center">
                {mode !== "reset" && <Stepper currentStep={2} />}

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-[440px] mt-12 relative z-10"
                >
                    {/* Logo */}
                    <div className="flex justify-center mb-10">
                        <Link href="/" className="inline-flex items-center gap-2.5 group">
                            <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10 shadow-lg shadow-primary/5 group-hover:scale-110 transition-transform p-1.5">
                                <Logo className="w-full h-full" />
                            </div>
                            <span className="font-bold text-2xl tracking-tight text-foreground">CreatorPulse AI</span>
                        </Link>
                    </div>

                    <div className="bg-card border border-border rounded-3xl p-8 shadow-2xl shadow-primary/5">
                        <AnimatePresence mode="wait">
                            {!isVerified ? (
                                <motion.div
                                    key="verify-form"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="text-center"
                                >
                                    <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                        <ShieldCheck className="w-8 h-8 text-primary" />
                                    </div>

                                    <h1 className="text-2xl font-bold mb-2">Check your email</h1>
                                    <p className="text-muted-foreground text-sm mb-8">
                                        We&apos;ve sent a 6-digit verification code to <br />
                                        <span className="text-foreground font-semibold">{email}</span>
                                    </p>

                                    <div className="flex justify-between gap-2 mb-8" onPaste={handlePaste}>
                                        {otp.map((digit, index) => (
                                            <input
                                                key={index}
                                                ref={(el) => { inputRefs.current[index] = el; }}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={1}
                                                value={digit}
                                                onChange={e => handleChange(index, e.target.value)}
                                                onKeyDown={e => handleKeyDown(index, e)}
                                                className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold rounded-xl border border-border bg-background transition-all focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                                disabled={isLoading}
                                            />
                                        ))}
                                    </div>

                                    <Button
                                        onClick={handleVerify}
                                        disabled={isLoading || otp.some(d => !d)}
                                        className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg relative overflow-hidden"
                                    >
                                        {isLoading ? (
                                            <div className="flex items-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                <span>Verifying...</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <span>Continue</span>
                                                <ArrowRight className="w-4 h-4" />
                                            </div>
                                        )}
                                    </Button>

                                    <div className="mt-8 flex flex-col items-center gap-4">
                                        <button
                                            onClick={handleResend}
                                            type="button"
                                            disabled={isResending}
                                            className="text-sm font-medium text-primary hover:text-primary/80 flex items-center gap-2 transition-colors disabled:opacity-50"
                                        >
                                            <RefreshCcw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                                            Resend code
                                        </button>
                                        <Link href="/signup" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                                            Back to sign up
                                        </Link>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="text-center py-6"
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
                                    <h1 className="text-2xl font-bold mb-2">Verified!</h1>
                                    <p className="text-muted-foreground text-sm">
                                        Setting up your workspace...
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <p className="text-center text-xs text-muted-foreground mt-8 px-6">
                        Facing issues? Contact <span className="text-primary font-medium cursor-pointer hover:underline">support@creatorpulse.ai</span>
                    </p>
                </motion.div>
            </div>

            {/* Background Aesthetics */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
                <div className="absolute bottom-[20%] right-[10%] w-[350px] h-[350px] bg-accent/5 rounded-full blur-[100px]" />
            </div>
        </div>
    );
}

export default function VerifyPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex flex-col items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-muted-foreground animate-pulse">Securing session...</p>
                </div>
            </div>
        }>
            <VerifyContent />
        </Suspense>
    );
}
