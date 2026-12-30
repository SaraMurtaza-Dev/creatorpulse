"use client";

import { useState, useEffect } from "react";
import { Bell, Search, User, Menu, Zap, Sparkles, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { AssistantChat } from "./assistant-chat";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { fetchUser } from "@/lib/api";

export function Header() {
    const pathname = usePathname();
    const [mounted, setMounted] = useState(false);
    const [user, setUser] = useState<{ full_name: string; email: string } | null>(null);

    useEffect(() => {
        setMounted(true);
        fetchUser().then(setUser).catch(console.error);
    }, []);

    // Map paths to readable names
    const getPageName = (path: string) => {
        const segments = path.split('/').filter(Boolean);
        if (segments.length === 0 || (segments.length === 1 && segments[0] === 'dashboard')) {
            return "Overview";
        }
        const lastSegment = segments[segments.length - 1];
        const routeLabels: Record<string, string> = {
            targeting: "Discovery Hub",
            campaigns: "Campaigns",
            outreach: "Outreach Queue",
            inbox: "Inbox & Triage",
            analytics: "Analytics",
            users: "User Management",
            import: "Import CSV",
            "audit-logs": "Audit Logs",
            settings: "Settings",
        };
        if (routeLabels[lastSegment]) return routeLabels[lastSegment];
        return lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1);
    };

    const [isChatOpen, setIsChatOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [aiContext, setAiContext] = useState<any>(null);

    useEffect(() => {
        const handleContextUpdate = (e: any) => {
            setAiContext(e.detail);
        };
        window.addEventListener('ai-context-update', handleContextUpdate);
        return () => window.removeEventListener('ai-context-update', handleContextUpdate);
    }, []);

    const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            setIsChatOpen(true);
        }
    };

    const pageName = getPageName(pathname);

    return (
        <header className="h-20 border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-40 px-6 lg:px-8 flex items-center justify-between">
            {/* Mobile Menu Toggle (Desktop handled by Sidebar) */}
            <div className="flex items-center gap-4 lg:hidden">
                <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
                    <Menu className="h-5 w-5" />
                </Button>
                <div className="w-8 h-8 bg-primary/5 rounded-lg flex items-center justify-center shrink-0 border border-primary/10 p-1">
                    <Logo className="w-full h-full" />
                </div>
            </div>

            {/* Breadcrumbs */}
            <div className="hidden sm:flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">Dashboard</span>
                <span className="text-muted-foreground/40 font-light">/</span>
                <span className="text-sm font-semibold tracking-tight text-foreground">{pageName}</span>
            </div>



            {/* Right Side Actions */}
            <div className="flex items-center gap-4">
                {/* Credits Balance */}


                {/* Assistant Toggle */}
                <Button
                    onClick={() => setIsChatOpen(!isChatOpen)}
                    className="hidden sm:flex h-9 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20 gap-2 px-4 rounded-full transition-all active:scale-95"
                >
                    <Sparkles className="w-4 h-4" />
                    <span>Assistant</span>
                </Button>

                <div className="flex items-center gap-2">
                    {mounted ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="flex items-center gap-3 pl-1 group cursor-pointer outline-none bg-transparent border-0 text-left"
                                >
                                    <div className="hidden sm:flex flex-col items-end">
                                        <span className="text-sm font-bold text-foreground leading-none">{user?.full_name || "Guest User"}</span>
                                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest pt-1">Pro Account</span>
                                    </div>
                                    <div className="w-9 h-9 rounded-xl bg-muted border border-border flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105">
                                        <User className="w-5 h-5 text-muted-foreground" />
                                    </div>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 bg-card border-border shadow-xl">
                                <DropdownMenuItem
                                    className="text-red-500/80 focus:text-red-500 focus:bg-red-500/10 cursor-pointer font-medium hover:text-red-500 transition-colors"
                                    onClick={() => {
                                        localStorage.removeItem("token");
                                        document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
                                        window.location.href = "/login";
                                    }}
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <div className="flex items-center gap-3 pl-1">
                            <div className="hidden sm:flex flex-col items-end">
                                <span className="text-sm font-bold text-foreground leading-none">Guest User</span>
                                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest pt-1">Pro Account</span>
                            </div>
                            <div className="w-9 h-9 rounded-xl bg-muted border border-border flex items-center justify-center overflow-hidden">
                                <User className="w-5 h-5 text-muted-foreground" />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <AssistantChat
                isOpen={isChatOpen}
                onClose={() => {
                    setIsChatOpen(false);
                    setSearchQuery("");
                }}
                initialQuery={searchQuery}
                pathname={pathname}
            />
        </header>
    );
}
