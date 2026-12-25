"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    MessageSquare,
    BarChart3,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Target,
    Inbox,
    Upload,
    ShieldCheck,
    Users,
    Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Logo } from "./logo";
import { fetchUser } from "@/lib/api";

const baseNavItems = [
    { label: "Discovery Hub", icon: Target, href: "/dashboard/targeting", adminOnly: false },
    { label: "Campaigns", icon: MessageSquare, href: "/dashboard/campaigns", adminOnly: false },
    { label: "Outreach Queue", icon: Send, href: "/dashboard/outreach", adminOnly: false },
    { label: "Inbox & Triage", icon: Inbox, href: "/dashboard/inbox", adminOnly: false },
    { label: "Analytics", icon: BarChart3, href: "/dashboard/analytics", adminOnly: false },
    { label: "User Management", icon: Users, href: "/dashboard/users", adminOnly: true },
    { label: "Import CSV", icon: Upload, href: "/dashboard/import", adminOnly: true },
    { label: "Audit Logs", icon: ShieldCheck, href: "/dashboard/audit-logs", adminOnly: true },
    { label: "Settings", icon: Settings, href: "/dashboard/settings", adminOnly: false },
];

export function Sidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [userRole, setUserRole] = useState<string>("campaign_manager");

    useEffect(() => {
        fetchUser()
            .then((u) => {
                if (u?.role) setUserRole(u.role);
            })
            .catch(() => {});
    }, []);

    const isAdmin = userRole === "admin";
    const navItems = baseNavItems.filter((item) => !item.adminOnly || isAdmin);

    return (
        <motion.aside
            initial={false}
            animate={{ width: isCollapsed ? "110px" : "280px" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={cn(
                "relative h-screen bg-card/40 backdrop-blur-3xl border-r border-border/10 flex flex-col z-[100] shadow-md",
                "hidden lg:flex"
            )}
        >
            {/* Content Wrapper for clipping text during animation */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Logo Section */}
                <div className="px-8 py-10 mb-2 overflow-hidden">
                    <Link href="/dashboard" className="flex items-center gap-4 group">
                        <div className="relative shrink-0 transition-transform duration-500">
                            <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center shadow-md overflow-hidden relative p-1 border border-primary/10">
                                <Logo className="w-full h-full" />
                            </div>
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-card shadow-sm animate-pulse" />
                        </div>
                        <AnimatePresence>
                            {!isCollapsed && (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20, transition: { duration: 0.1 } }}
                                    transition={{ delay: 0.2, duration: 0.4 }}
                                    className="flex flex-col whitespace-nowrap"
                                >
                                    <span className="font-black text-xl tracking-tighter text-foreground italic leading-none">CreatorPulse AI</span>
                                    <span className="text-[9px] font-black text-primary uppercase tracking-[0.3em] mt-1 italic opacity-60">
                                        {isAdmin ? "System Admin" : "Campaign Manager"}
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Link>
                </div>

                {/* Navigation Items */}
                <div className="flex-1 px-4 space-y-2 overflow-y-auto no-scrollbar">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link key={item.href} href={item.href}>
                                <motion.div
                                    whileHover={{ x: 4 }}
                                    whileTap={{ scale: 0.98 }}
                                    className={cn(
                                        "relative flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 group cursor-pointer overflow-hidden",
                                        isActive
                                            ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                                            : "text-muted-foreground/60 hover:bg-muted/40 hover:text-foreground"
                                    )}
                                >
                                    <Icon className={cn(
                                        "w-5 h-5 shrink-0 transition-transform duration-500",
                                        isActive ? "text-primary-foreground scale-110" : "group-hover:text-primary group-hover:scale-110"
                                    )} />
                                    <AnimatePresence mode="wait">
                                        {!isCollapsed && (
                                            <motion.span
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -10, transition: { duration: 0.1 } }}
                                                transition={{ delay: 0.3, duration: 0.3 }}
                                                className="text-[13px] font-black italic tracking-tight whitespace-nowrap"
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>

                                    {isActive && !isCollapsed && (
                                        <div className="absolute left-[-10px] top-1/2 -translate-y-1/2 w-4 h-[60%] bg-white/20 blur-xl rounded-full" />
                                    )}

                                    <AnimatePresence>
                                        {isActive && !isCollapsed && (
                                            <motion.div
                                                layoutId="active-indicator"
                                                className="absolute right-3 w-1.5 h-1.5 rounded-full bg-primary-foreground shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                exit={{ scale: 0 }}
                                            />
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            </Link>
                        );
                    })}
                </div>

                {/* Bottom Actions Cluster */}
                <div className="p-6 mt-auto space-y-3">
                    <div
                        onClick={() => {
                            // Clear token from local storage
                            localStorage.removeItem("token");
                            // Clear token cookie
                            document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
                            // Redirect to login
                            window.location.href = "/login";
                        }}
                        className={cn(
                            "flex items-center gap-4 px-4 py-3.5 rounded-2xl text-red-500/40 hover:text-red-500 hover:bg-red-500/5 transition-all cursor-pointer group whitespace-nowrap overflow-hidden"
                        )}>
                        <LogOut className="w-5 h-5 shrink-0 transition-transform group-hover:-translate-x-1" />
                        <AnimatePresence>
                            {!isCollapsed && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10, transition: { duration: 0.1 } }}
                                    transition={{ delay: 0.3, duration: 0.3 }}
                                    className="text-[13px] font-black italic tracking-tight"
                                >
                                    Log Out
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Collapse Mechanism - SITS OUTSIDE the clipping wrapper */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-4 top-24 w-8 h-8 bg-background border border-border/40 rounded-xl flex items-center justify-center shadow-md hover:bg-primary hover:text-white transition-all z-[101] group"
            >
                {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <div className="absolute inset-0 bg-primary/10 blur-xl scale-0 group-hover:scale-150 transition-transform duration-500 -z-10" />
            </button>
        </motion.aside>
    );
}
