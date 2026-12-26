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
            animate={{ width: isCollapsed ? "80px" : "256px" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className={cn(
                "relative h-screen bg-card/85 backdrop-blur-xl border-r border-border flex flex-col z-[100] shrink-0",
                "hidden lg:flex"
            )}
        >
            {/* Content Wrapper */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Logo Section */}
                <div className={cn("h-20 border-b border-border/60 flex items-center shrink-0", isCollapsed ? "justify-center px-3" : "px-5")}>
                    <Link href="/dashboard/targeting" className="flex items-center gap-3 group min-w-0">
                        <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center shrink-0 p-1 border border-primary/15 shadow-xs">
                            <Logo className="w-full h-full" />
                        </div>
                        <AnimatePresence initial={false}>
                            {!isCollapsed && (
                                <motion.div
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -8, transition: { duration: 0.1 } }}
                                    transition={{ duration: 0.2 }}
                                    className="flex flex-col min-w-0"
                                >
                                    <span className="font-bold text-[17px] tracking-tight text-foreground leading-tight truncate">
                                        CreatorPulse AI
                                    </span>
                                    <span className="text-[11px] font-medium text-primary/80 tracking-wide mt-0.5 truncate">
                                        {isAdmin ? "System Admin" : "Campaign Manager"}
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Link>
                </div>

                {/* Navigation Items */}
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto no-scrollbar">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link key={item.href} href={item.href} title={isCollapsed ? item.label : undefined}>
                                <div
                                    className={cn(
                                        "relative flex items-center rounded-xl transition-all duration-150 group cursor-pointer",
                                        isCollapsed ? "justify-center px-0 py-2.5" : "gap-3 px-3.5 py-2.5",
                                        isActive
                                            ? "bg-primary text-primary-foreground shadow-sm"
                                            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                                    )}
                                >
                                    <Icon
                                        className={cn(
                                            "w-[18px] h-[18px] shrink-0 transition-colors",
                                            isActive
                                                ? "text-primary-foreground"
                                                : "text-muted-foreground group-hover:text-primary"
                                        )}
                                    />
                                    <AnimatePresence initial={false}>
                                        {!isCollapsed && (
                                            <motion.span
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                                                transition={{ duration: 0.15 }}
                                                className={cn(
                                                    "text-sm tracking-tight whitespace-nowrap truncate",
                                                    isActive ? "font-semibold" : "font-medium"
                                                )}
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>

                                    {isActive && !isCollapsed && (
                                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-foreground/90 shrink-0" />
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom Actions */}
                <div className="p-3 border-t border-border/60 mt-auto">
                    <button
                        type="button"
                        onClick={() => {
                            localStorage.removeItem("token");
                            document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
                            window.location.href = "/login";
                        }}
                        title={isCollapsed ? "Log Out" : undefined}
                        className={cn(
                            "w-full flex items-center rounded-xl text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer group",
                            isCollapsed ? "justify-center px-0 py-2.5" : "gap-3 px-3.5 py-2.5"
                        )}
                    >
                        <LogOut className="w-[18px] h-[18px] shrink-0" />
                        <AnimatePresence initial={false}>
                            {!isCollapsed && (
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, transition: { duration: 0.08 } }}
                                    transition={{ duration: 0.15 }}
                                    className="text-sm font-medium tracking-tight whitespace-nowrap"
                                >
                                    Log Out
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </div>

            {/* Collapse Toggle */}
            <button
                type="button"
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3.5 top-6 w-7 h-7 bg-card border border-border rounded-full flex items-center justify-center shadow-sm text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors z-[101]"
            >
                {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>
        </motion.aside>
    );
}
