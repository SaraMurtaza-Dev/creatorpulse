"use client";

import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Users,
    Mail,
    Link2,
    ShieldCheck,
    Check,
    Copy,
    UserPlus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface InviteTeamDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const roles = [
    { id: "admin", name: "Administrator", desc: "Full access to all chats & settings", icon: ShieldCheck },
    { id: "recruiter", name: "Recruiter", desc: "Can manage chats & approve creators", icon: UserPlus },
    { id: "viewer", name: "Viewer", desc: "Read-only access to conversations", icon: Users },
];

export function InviteTeamDialog({ open, onOpenChange }: InviteTeamDialogProps) {
    const [email, setEmail] = useState("");
    const [selectedRole, setSelectedRole] = useState("recruiter");
    const [copied, setCopied] = useState(false);

    const handleCopyLink = () => {
        navigator.clipboard.writeText("https://creatorpulse.ai/join/x7y2z9");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-border/50 bg-background/95 backdrop-blur-2xl shadow-2xl rounded-[2.5rem] gap-0">
                <div className="p-8">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                                <UserPlus className="w-5 h-5 text-primary" />
                            </div>
                            Invite Collaborators
                        </DialogTitle>
                        <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 pt-2">
                            Share this recruitment hub with your team
                        </DialogDescription>
                    </DialogHeader>

                    <div className="mt-8 space-y-6">
                        {/* Email Input */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Addresses</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                                <Input
                                    placeholder="name@company.com, team@agency.co"
                                    className="h-12 pl-11 rounded-2xl bg-white/50 border-border/50 focus:border-primary/50 text-sm font-medium transition-all"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Role Selection */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Access Role</label>
                            <div className="grid grid-cols-1 gap-2">
                                {roles.map((role) => (
                                    <button
                                        key={role.id}
                                        onClick={() => setSelectedRole(role.id)}
                                        className={cn(
                                            "flex items-center justify-between p-3 rounded-2xl border transition-all text-left group",
                                            selectedRole === role.id
                                                ? "bg-primary/5 border-primary/40 shadow-sm"
                                                : "bg-background/50 border-transparent hover:border-border/60 hover:bg-muted/30"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                                                selectedRole === role.id ? "bg-primary text-white" : "bg-muted text-muted-foreground group-hover:bg-muted/80"
                                            )}>
                                                <role.icon className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold">{role.name}</p>
                                                <p className="text-[9px] text-muted-foreground font-medium">{role.desc}</p>
                                            </div>
                                        </div>
                                        {selectedRole === role.id && <Check className="w-4 h-4 text-primary mr-2" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <Button className="w-full h-12 rounded-2xl bg-[#3B6648] hover:bg-[#2F523A] text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-[#3B6648]/20 transition-all active:scale-[0.98]">
                            Send Invitations
                        </Button>
                    </div>

                    {/* Divider */}
                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border/10"></span></div>
                        <div className="relative flex justify-center text-[10px] uppercase font-black"><span className="bg-background px-4 text-muted-foreground/40 tracking-widest">or share link</span></div>
                    </div>

                    {/* Copy Link Section */}
                    <div className="flex items-center gap-2 p-2 pl-4 rounded-2xl bg-muted/30 border border-border/10">
                        <Link2 className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-[10px] font-bold text-muted-foreground/80 flex-1 truncate">creatorpulse.ai/join/x7y2z9...</span>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={handleCopyLink}
                            className="h-8 rounded-xl text-[10px] font-bold uppercase tracking-tight gap-2"
                        >
                            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copied ? "Copied" : "Copy Link"}
                        </Button>
                    </div>
                </div>

                {/* Footer: Already in Workspace */}
                <div className="bg-muted/20 p-6 pt-0 border-t border-border/5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 mb-4 text-center">In this workspace</p>
                    <div className="flex justify-center -space-x-2 pb-6">
                        {[1, 2, 3].map((i) => (
                            <Avatar key={i} className="w-8 h-8 border-2 border-background">
                                <AvatarImage src={`https://i.pravatar.cc/150?u=${i}`} />
                                <AvatarFallback className="text-[10px] font-bold">U{i}</AvatarFallback>
                            </Avatar>
                        ))}
                        <div className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                            +5
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
