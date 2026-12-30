"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    MessageSquare,
    BarChart3,
    Settings,
    LogOut,
    ChevronLeft,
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
        <aside
            style={{ width: isCollapsed ? 72 : 256 }}
            className={cn(
                "relative h-screen bg-card/85 backdrop-blur-xl border-r border-border flex flex-col z-[100] shrink-0",
                "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[width]",
                "hidden lg:flex"
            )}
        >
            {/* Content Wrapper — fixed px-4 (16px) so 16 + 40 + 16 = 72px collapsed, icons never jump */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Logo Section */}
                <div className="h-20 px-4 border-b border-border/60 flex items-center shrink-0 overflow-hidden">
                    <Link href="/dashboard/targeting" className="flex items-center group min-w-0">
                        <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center shrink-0 p-1.5 border border-primary/15 shadow-xs">
                            <Logo className="w-full h-full" />
                        </div>
                        <div
                            className={cn(
                                "ml-3 flex flex-col min-w-0 whitespace-nowrap transition-all duration-200 ease-out",
                                isCollapsed ? "opacity-0 -translate-x-2 pointer-events-none" : "opacity-100 translate-x-0"
                            )}
                        >
                            <span className="font-bold text-[17px] tracking-tight text-foreground leading-tight">
                                CreatorPulse AI
                            </span>
                            <span className="text-[11px] font-medium text-primary/80 tracking-wide mt-0.5">
                                {isAdmin ? "System Admin" : "Campaign Manager"}
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Navigation Items */}
                <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto overflow-x-hidden no-scrollbar">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={isCollapsed ? item.label : undefined}
                                className="block"
                            >
                                <div
                                    className={cn(
                                        "relative flex items-center h-10 w-full rounded-xl overflow-hidden transition-colors duration-150 group cursor-pointer",
                                        isActive
                                            ? "bg-primary text-primary-foreground shadow-sm"
                                            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                                    )}
                                >
                                    {/* Fixed 40x40 icon slot — stays dead-center in 72px collapsed & never shifts */}
                                    <span className="w-10 h-10 shrink-0 flex items-center justify-center">
                                        <Icon
                                            className={cn(
                                                "w-[18px] h-[18px] transition-colors",
                                                isActive
                                                    ? "text-primary-foreground"
                                                    : "text-muted-foreground group-hover:text-primary"
                                            )}
                                        />
                                    </span>

                                    <span
                                        className={cn(
                                            "pr-3 text-sm tracking-tight whitespace-nowrap transition-opacity duration-200",
                                            isActive ? "font-semibold" : "font-medium",
                                            isCollapsed ? "opacity-0" : "opacity-100"
                                        )}
                                    >
                                        {item.label}
                                    </span>

                                    {isActive && (
                                        <span
                                            className={cn(
                                                "ml-auto mr-3 w-1.5 h-1.5 rounded-full bg-primary-foreground/90 shrink-0 transition-opacity duration-150",
                                                isCollapsed ? "opacity-0" : "opacity-100"
                                            )}
                                        />
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom Actions */}
                <div className="px-4 py-3 border-t border-border/60 mt-auto overflow-hidden">
                    <button
                        type="button"
                        onClick={() => {
                            localStorage.removeItem("token");
                            document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
                            window.location.href = "/login";
                        }}
                        title={isCollapsed ? "Log Out" : undefined}
                        className="flex items-center h-10 w-full rounded-xl overflow-hidden text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer group"
                    >
                        <span className="w-10 h-10 shrink-0 flex items-center justify-center">
                            <LogOut className="w-[18px] h-[18px]" />
                        </span>
                        <span
                            className={cn(
                                "pr-3 text-sm font-medium tracking-tight whitespace-nowrap transition-opacity duration-200",
                                isCollapsed ? "opacity-0" : "opacity-100"
                            )}
                        >
                            Log Out
                        </span>
                    </button>
                </div>
            </div>

            {/* Collapse Toggle — smooth 180deg chevron rotation */}
            <button
                type="button"
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3.5 top-[26px] w-7 h-7 bg-card border border-border rounded-full flex items-center justify-center shadow-sm text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors z-[101]"
            >
                <ChevronLeft
                    className={cn(
                        "w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        isCollapsed ? "rotate-180" : "rotate-0"
                    )}
                />
            </button>
        </aside>
    );
}
