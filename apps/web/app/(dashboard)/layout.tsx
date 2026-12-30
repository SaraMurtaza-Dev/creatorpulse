"use client";

import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { AiTaskProvider } from "@/components/dashboard/ai-task-context";
import { AiProgressDock } from "@/components/dashboard/ai-progress-dock";
import { motion } from "framer-motion";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AiTaskProvider>
            <div className="flex h-screen bg-background overflow-hidden">
                {/* Sidebar - Desktop */}
                <Sidebar />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                    {/* Header */}
                    <Header />

                    {/* Content */}
                    <main className="flex-1 overflow-y-auto overflow-x-hidden px-6 lg:px-8 py-6 lg:py-8">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                            className="w-full"
                        >
                            {children}
                        </motion.div>
                    </main>

                    {/* Decorative Background Glows */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none -z-10" />
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none -z-10" />
                </div>

                {/* NFR-01: Persistent Non-Blocking Real-Time AI Progress Dock */}
                <AiProgressDock />
            </div>
        </AiTaskProvider>
    );
}
