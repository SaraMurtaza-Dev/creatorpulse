"use client";

import { motion } from "framer-motion";
import { Check, CreditCard, Mail, User, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepperProps {
    currentStep: number;
    steps?: { title: string; icon: any }[];
}

const defaultSteps = [
    { title: "Account", icon: User },
    { title: "Payment", icon: CreditCard },
    { title: "Verify", icon: Mail },
    { title: "Setup", icon: Building2 },
];

export function Stepper({ currentStep, steps = defaultSteps }: StepperProps) {
    return (
        <div className="w-full max-w-4xl mx-auto mb-12">
            <div className="relative flex justify-between">
                {/* Background Line */}
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2 z-0" />

                {/* Progress Line */}
                <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
                    className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 z-0 transition-all duration-500"
                />

                {steps.map((step, index) => {
                    const isCompleted = index < currentStep;
                    const isActive = index === currentStep;
                    const Icon = step.icon;

                    return (
                        <div key={index} className="relative z-10 flex flex-col items-center">
                            <motion.div
                                initial={false}
                                animate={{
                                    backgroundColor: isCompleted || isActive ? "var(--primary)" : "var(--background)",
                                    borderColor: isCompleted || isActive ? "var(--primary)" : "var(--border)",
                                    scale: isActive ? 1.1 : 1,
                                }}
                                className={cn(
                                    "w-8 h-8 md:w-10 md:h-10 rounded-full border-2 flex items-center justify-center transition-colors duration-300 shadow-sm",
                                    isActive ? "shadow-primary/20" : ""
                                )}
                            >
                                {isCompleted ? (
                                    <Check className="w-4 h-4 md:w-5 md:h-5 text-primary-foreground" />
                                ) : (
                                    <Icon className={cn(
                                        "w-4 h-4 md:w-5 md:h-5",
                                        isActive ? "text-primary-foreground" : "text-muted-foreground",
                                        isCompleted ? "text-primary-foreground" : ""
                                    )} />
                                )}
                            </motion.div>
                            <span className={cn(
                                "absolute top-10 md:top-12 text-[8px] md:text-[10px] font-black uppercase tracking-[1px] md:tracking-[2px] whitespace-nowrap",
                                "hidden sm:block", // Hide on mobile tiny screens if it gets too crowded
                                isActive || isCompleted ? "text-foreground" : "text-muted-foreground"
                            )}>
                                {step.title}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
